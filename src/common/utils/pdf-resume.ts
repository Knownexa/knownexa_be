function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 78): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ` ${w}`;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export interface PdfResumeInput {
  id: string;
  applicantName: string;
  jobTitle: string;
  applicantPhone: string;
  applicantEmail: string;
  resumeName: string;
  status: string;
  createdAt: string;
  coverNote: string;
  extraSections?: Array<{ heading: string; lines: string[] }>;
}

export function buildResumePdfDataUrl(input: PdfResumeInput): {
  dataUrl: string;
  size: number;
} {
  const cmds: string[] = [];

  cmds.push('0.00 0.07 0.20 rg');
  cmds.push('0 742 595 100 re f');
  cmds.push('1.00 0.48 0.00 rg');
  cmds.push('0 738 595 4 re f');

  cmds.push('1 1 1 rg');
  cmds.push('BT /F2 20 Tf 48 798 Td (' + escapePdfText(input.applicantName) + ') Tj ET');
  cmds.push('0.78 0.87 1.00 rg');
  cmds.push(
    'BT /F1 11 Tf 48 776 Td (' +
      escapePdfText(`Candidate for ${input.jobTitle}  |  Application ${input.id}`) +
      ') Tj ET',
  );
  cmds.push(
    'BT /F1 9.5 Tf 48 758 Td (' +
      escapePdfText(`Phone: ${input.applicantPhone}   |   Email: ${input.applicantEmail}`) +
      ') Tj ET',
  );

  let y = 702;

  const drawSectionHeading = (title: string) => {
    cmds.push('0.00 0.28 0.67 rg');
    cmds.push(`BT /F2 11 Tf 48 ${y} Td (${escapePdfText(title.toUpperCase())}) Tj ET`);
    y -= 6;
    cmds.push('0.85 0.90 0.98 RG 1 w');
    cmds.push(`48 ${y} m 547 ${y} l S`);
    y -= 18;
  };

  const drawBodyLine = (line: string) => {
    if (y < 70) return;
    cmds.push('0.10 0.16 0.28 rg');
    cmds.push(`BT /F1 10.5 Tf 48 ${y} Td (${escapePdfText(line)}) Tj ET`);
    y -= 16;
  };

  drawSectionHeading('Application Details');
  drawBodyLine(`Position Applied : ${input.jobTitle}`);
  drawBodyLine(`Application ID   : ${input.id}`);
  drawBodyLine(`Current Stage    : ${input.status}`);
  drawBodyLine(`Submitted Date   : ${new Date(input.createdAt).toLocaleDateString('en-IN')}`);
  drawBodyLine(`Resume Reference : ${input.resumeName}`);
  y -= 10;

  drawSectionHeading('Profile Summary & Cover Note');
  for (const line of wrapText(input.coverNote || 'Submitted via Knownexa Careers portal.', 80)) {
    drawBodyLine(line);
  }
  y -= 10;

  if (input.extraSections) {
    for (const sec of input.extraSections) {
      if (y < 100) break;
      drawSectionHeading(sec.heading);
      for (const rawLine of sec.lines) {
        for (const wrapped of wrapText(rawLine, 80)) {
          drawBodyLine(wrapped);
        }
      }
      y -= 8;
    }
  }

  cmds.push('0.55 0.60 0.68 rg');
  cmds.push(
    'BT /F1 8.5 Tf 48 36 Td (Knownexa Management Pvt. Ltd. — Recruitment & HR Advisory Dossier) Tj ET',
  );

  const streamContent = cmds.join('\n');
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  const buf = Buffer.from(pdf, 'latin1');
  return {
    dataUrl: `data:application/pdf;base64,${buf.toString('base64')}`,
    size: buf.length,
  };
}
