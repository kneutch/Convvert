import { Injectable, BadRequestException } from '@nestjs/common';
import { FileFormat } from '@convvert/shared';
import { parseCsv } from './parsers/csv.parser';
import { parseJson } from './parsers/json.parser';
import { parseXml } from './parsers/xml.parser';
import { parsePdf } from './parsers/pdf.parser';

export interface ParsedFileResult {
  records: Record<string, unknown>[];
  format: FileFormat;
  totalRecords: number;
  fields: string[];
}

@Injectable()
export class FilesService {
  async parseFile(
    buffer: Buffer,
    mimetype: string,
    originalname: string,
  ): Promise<ParsedFileResult> {
    const format = this.detectFormat(mimetype, originalname);
    const content = buffer.toString('utf-8');

    let records: Record<string, unknown>[];

    try {
      switch (format) {
        case FileFormat.csv:
          records = parseCsv(content);
          break;
        case FileFormat.json:
          records = parseJson(content);
          break;
        case FileFormat.xml:
          records = parseXml(content);
          break;
        case FileFormat.pdf:
          records = await parsePdf(buffer);
          break;
        default:
          throw new BadRequestException(`Unsupported format: ${format}`);
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(
        `Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }

    const fields = records.length > 0 ? Object.keys(records[0]) : [];

    return {
      records,
      format,
      totalRecords: records.length,
      fields,
    };
  }

  private detectFormat(mimetype: string, filename: string): FileFormat {
    const ext = filename.split('.').pop()?.toLowerCase();

    if (ext === 'csv' || mimetype === 'text/csv') return FileFormat.csv;
    if (ext === 'json' || mimetype === 'application/json') return FileFormat.json;
    if (ext === 'xml' || mimetype === 'application/xml' || mimetype === 'text/xml') return FileFormat.xml;
    if (ext === 'pdf' || mimetype === 'application/pdf') return FileFormat.pdf;

    throw new BadRequestException(`Cannot determine file format for: ${filename}`);
  }
}
