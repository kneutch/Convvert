import * as pdfParse from 'pdf-parse';

export async function parsePdf(buffer: Buffer): Promise<Record<string, unknown>[]> {
  const data = await pdfParse(buffer);
  const lines = data.text
    .split('\n')
    .map((l: string) => l.trim())
    .filter((l: string) => l.length > 0);

  return lines.map((line: string, index: number) => ({
    lineNumber: index + 1,
    text: line,
  }));
}
