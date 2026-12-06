import type { ResumeDocumentInput } from './portfolioLogic';

/**
 * Pure, zero-dependency PDF 1.4 generator producing an ATS-parseable,
 * single-page executive resume with selectable text, clean typography,
 * subtle warm-bronze accents, and clickable URI link annotations.
 */

// Approximate Helvetica character width units (per 1000 em) for accurate wrapping & right alignment
const HELVETICA_WIDTHS: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
  '@': 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778,
  R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  '[': 278, '\\': 278, ']': 278, '^': 469, _: 556, '`': 333,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222,
  j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333,
  s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  '{': 334, '|': 260, '}': 334, '~': 584
};

const PAGE_WIDTH = 595.28; // A4 width in pt
const PAGE_HEIGHT = 841.89; // A4 height in pt
const MARGIN_X = 46;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

type PdfFont = 'F1' | 'F2'; // F1 = Helvetica, F2 = Helvetica-Bold

interface LinkAnnotation {
  rect: [number, number, number, number];
  uri: string;
}

/**
 * Normalizes Unicode punctuation to clean WinAnsi/ASCII equivalents
 * so standard PDF Type1 Helvetica renders every glyph cleanly.
 */
export function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '');
}

function escapePdfString(text: string): string {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function measureTextWidth(text: string, fontSize: number, font: PdfFont): number {
  const clean = sanitizePdfText(text);
  const boldFactor = font === 'F2' ? 1.055 : 1;
  let units = 0;
  for (let i = 0; i < clean.length; i += 1) {
    units += HELVETICA_WIDTHS[clean[i]] ?? 556;
  }
  return (units / 1000) * fontSize * boldFactor;
}

function wrapText(text: string, maxWidth: number, fontSize: number, font: PdfFont): string[] {
  const words = sanitizePdfText(text).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (measureTextWidth(candidate, fontSize, font) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function rgb(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`;
}

const COLOR_INK = rgb(28, 25, 23); // #1C1917
const COLOR_BODY = rgb(68, 64, 60); // #44403C
const COLOR_MUTED = rgb(107, 100, 94); // #6B645E
const COLOR_ACCENT = rgb(154, 107, 59); // #9A6B3B
const COLOR_RULE = rgb(214, 208, 200); // #D6D0C8

function toCompactDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

export function buildResumePdfBytes(input: ResumeDocumentInput): Uint8Array<ArrayBuffer> {
  const ops: string[] = [];
  const links: LinkAnnotation[] = [];
  let y = PAGE_HEIGHT - 46;

  const drawText = (
    text: string,
    x: number,
    baselineY: number,
    fontSize: number,
    font: PdfFont,
    color: string
  ) => {
    ops.push(
      `BT /${font} ${fontSize.toFixed(1)} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${baselineY.toFixed(2)} Tm (${escapePdfString(text)}) Tj ET`
    );
  };

  const drawLinkText = (
    label: string,
    uri: string,
    x: number,
    baselineY: number,
    fontSize: number,
    font: PdfFont,
    color: string
  ): number => {
    const width = measureTextWidth(label, fontSize, font);
    drawText(label, x, baselineY, fontSize, font, color);
    // Subtle underline
    ops.push(
      `q 0.5 w ${COLOR_RULE} RG ${x.toFixed(2)} ${(baselineY - 1.8).toFixed(2)} m ${(x + width).toFixed(2)} ${(baselineY - 1.8).toFixed(2)} l S Q`
    );
    links.push({
      rect: [x, baselineY - 2, x + width, baselineY + fontSize * 0.95],
      uri
    });
    return width;
  };

  const drawRule = (ruleY: number, lineWidth = 0.75, color = COLOR_RULE) => {
    ops.push(
      `q ${lineWidth.toFixed(2)} w ${color} RG ${MARGIN_X.toFixed(2)} ${ruleY.toFixed(2)} m ${(PAGE_WIDTH - MARGIN_X).toFixed(2)} ${ruleY.toFixed(2)} l S Q`
    );
  };

  const drawSectionHeading = (title: string) => {
    y -= 10;
    drawText(title.toUpperCase(), MARGIN_X, y, 9.5, 'F2', COLOR_ACCENT);
    y -= 5;
    drawRule(y, 0.7, COLOR_RULE);
    y -= 13;
  };

  // --- Header ---
  drawText(input.name, MARGIN_X, y, 22, 'F2', COLOR_INK);
  y -= 18;
  drawText(input.subtitle, MARGIN_X, y, 11.5, 'F2', COLOR_ACCENT);
  y -= 16;

  // Contact line with real clickable links
  const contactItems: Array<{ label: string; uri?: string }> = [
    { label: input.location },
    { label: input.email, uri: `mailto:${input.email}` },
    { label: input.phoneDisplay, uri: `tel:${input.phoneDisplay.replace(/[^+\d]/g, '')}` },
    { label: toCompactDisplayUrl(input.githubUrl), uri: input.githubUrl },
    { label: 'LinkedIn', uri: input.linkedinUrl }
  ];

  let cursorX = MARGIN_X;
  const contactFontSize = 9;
  const sep = '  |  ';
  const sepWidth = measureTextWidth(sep, contactFontSize, 'F1');

  contactItems.forEach((item, idx) => {
    const itemWidth = measureTextWidth(item.label, contactFontSize, 'F1');
    if (cursorX + itemWidth > PAGE_WIDTH - MARGIN_X && cursorX > MARGIN_X) {
      y -= 13;
      cursorX = MARGIN_X;
    }
    if (item.uri) {
      drawLinkText(item.label, item.uri, cursorX, y, contactFontSize, 'F1', COLOR_INK);
    } else {
      drawText(item.label, cursorX, y, contactFontSize, 'F1', COLOR_MUTED);
    }
    cursorX += itemWidth;

    if (idx < contactItems.length - 1) {
      if (cursorX + sepWidth < PAGE_WIDTH - MARGIN_X) {
        drawText(sep, cursorX, y, contactFontSize, 'F1', COLOR_RULE);
        cursorX += sepWidth;
      } else {
        y -= 13;
        cursorX = MARGIN_X;
      }
    }
  });

  y -= 10;
  drawRule(y, 1.2, COLOR_ACCENT);
  y -= 8;

  // --- Profile Summary ---
  drawSectionHeading('Profile Summary');
  const summaryLines = wrapText(input.summary, CONTENT_WIDTH, 9.5, 'F1');
  for (const line of summaryLines) {
    drawText(line, MARGIN_X, y, 9.5, 'F1', COLOR_BODY);
    y -= 13.5;
  }

  // --- Technical Skills ---
  drawSectionHeading('Technical Skills');
  for (const group of input.skills) {
    const prefix = `${group.title}: `;
    const prefixWidth = measureTextWidth(prefix, 9.5, 'F2');
    const itemsText = group.items.join(', ');
    const remainingWidth = CONTENT_WIDTH - prefixWidth;
    const skillLines = wrapText(itemsText, remainingWidth, 9.5, 'F1');

    drawText(prefix, MARGIN_X, y, 9.5, 'F2', COLOR_INK);
    if (skillLines.length > 0) {
      drawText(skillLines[0], MARGIN_X + prefixWidth, y, 9.5, 'F1', COLOR_BODY);
      y -= 13.5;
      for (let i = 1; i < skillLines.length; i += 1) {
        drawText(skillLines[i], MARGIN_X + prefixWidth, y, 9.5, 'F1', COLOR_BODY);
        y -= 13.5;
      }
    } else {
      y -= 13.5;
    }
  }

  // --- Featured Projects ---
  drawSectionHeading('Featured Projects');
  for (const project of input.featuredProjects) {
    if (y < 110) {
      break;
    }
    drawText(project.title, MARGIN_X, y, 10.5, 'F2', COLOR_INK);
    const yearW = measureTextWidth(project.year, 9, 'F1');
    drawText(project.year, PAGE_WIDTH - MARGIN_X - yearW, y, 9, 'F1', COLOR_MUTED);
    y -= 12.5;

    // Tech stack + clickable Live Demo & GitHub links
    let metaX = MARGIN_X;
    const stackLabel = project.technologies.join(' | ');
    drawText(stackLabel, metaX, y, 8.5, 'F1', COLOR_MUTED);
    metaX += measureTextWidth(stackLabel, 8.5, 'F1');

    const metaSep = '  -  ';
    drawText(metaSep, metaX, y, 8.5, 'F1', COLOR_MUTED);
    metaX += measureTextWidth(metaSep, 8.5, 'F1');

    metaX += drawLinkText('Live Demo', project.liveLink, metaX, y, 8.5, 'F2', COLOR_ACCENT);
    drawText('  |  ', metaX, y, 8.5, 'F1', COLOR_MUTED);
    metaX += measureTextWidth('  |  ', 8.5, 'F1');
    drawLinkText('GitHub', project.codeLink, metaX, y, 8.5, 'F1', COLOR_INK);
    y -= 13;

    // 2 concise impact/how-it-works bullets
    const bullets = project.howItWorks.slice(0, 2);
    for (const point of bullets) {
      const bulletIndent = 10;
      const lines = wrapText(point, CONTENT_WIDTH - bulletIndent, 9, 'F1');
      lines.forEach((line, lineIdx) => {
        if (lineIdx === 0) {
          drawText('-', MARGIN_X, y, 9, 'F2', COLOR_ACCENT);
        }
        drawText(line, MARGIN_X + bulletIndent, y, 9, 'F1', COLOR_BODY);
        y -= 12.5;
      });
    }
    y -= 5;
  }

  // --- Experience & Education ---
  drawSectionHeading('Experience & Education');
  for (const entry of input.experience) {
    if (y < 52) {
      break;
    }
    const heading = `${entry.title} - ${entry.organization}`;
    drawText(heading, MARGIN_X, y, 10, 'F2', COLOR_INK);
    const periodW = measureTextWidth(entry.period, 9, 'F1');
    drawText(entry.period, PAGE_WIDTH - MARGIN_X - periodW, y, 9, 'F1', COLOR_MUTED);
    y -= 13;

    const descLines = wrapText(entry.description, CONTENT_WIDTH, 9, 'F1');
    for (const line of descLines) {
      drawText(line, MARGIN_X, y, 9, 'F1', COLOR_BODY);
      y -= 12.5;
    }
    y -= 4;
  }

  // Assemble valid PDF 1.4 binary with cross-reference table
  const contentStream = ops.join('\n');
  const objects: string[] = [];

  // 1: Catalog
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  // 2: Pages
  objects.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  // 3: Page (links start at object 7)
  const annotRefs = links.map((_, i) => `${7 + i} 0 R`).join(' ');
  const annotsEntry = links.length > 0 ? ` /Annots [${annotRefs}]` : '';
  objects.push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH.toFixed(2)} ${PAGE_HEIGHT.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R${annotsEntry} >>`
  );
  // 4: Helvetica
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  // 5: Helvetica-Bold
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  // 6: Content stream
  objects.push(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream`);

  // 7+: Clickable URI annotations
  for (const link of links) {
    const [x1, y1, x2, y2] = link.rect.map((v) => v.toFixed(2));
    objects.push(
      `<< /Type /Annot /Subtype /Link /Rect [${x1} ${y1} ${x2} ${y2}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${escapePdfString(link.uri)}) >> >>`
    );
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushString = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  };

  pushString('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const xrefOffsets: number[] = [0];
  objects.forEach((body, idx) => {
    xrefOffsets.push(offset);
    pushString(`${idx + 1} 0 obj\n${body}\nendobj\n`);
  });

  const xrefStart = offset;
  pushString(`xref\n0 ${objects.length + 1}\n`);
  pushString('0000000000 65535 f \n');
  for (let i = 1; i < xrefOffsets.length; i += 1) {
    pushString(`${String(xrefOffsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushString(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(new ArrayBuffer(totalLength));
  let writeOffset = 0;
  for (const chunk of chunks) {
    output.set(chunk, writeOffset);
    writeOffset += chunk.length;
  }

  return output;
}
