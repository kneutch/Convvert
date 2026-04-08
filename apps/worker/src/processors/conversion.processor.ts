import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaClient } from '@prisma/client';
import { TransformService } from '../services/transform.service';
import { StorageService } from '../services/storage.service';
import { FieldMapping, SchemaField, FileFormat, JobStatus } from '@convvert/shared';

interface ConversionJob {
  conversionId: string;
  records: Record<string, unknown>[];
  mappings: FieldMapping[];
  schemaFields: SchemaField[];
  outputFormat: FileFormat;
}

@Processor('conversions')
export class ConversionProcessor {
  private readonly logger = new Logger(ConversionProcessor.name);
  private readonly prisma = new PrismaClient();

  constructor(
    private transformService: TransformService,
    private storageService: StorageService,
  ) {}

  @Process('process')
  async handleConversion(job: Job<ConversionJob>): Promise<void> {
    const { conversionId, records, mappings, schemaFields, outputFormat } = job.data;

    this.logger.log(`Processing conversion ${conversionId}`);

    await this.prisma.conversion.update({
      where: { id: conversionId },
      data: { status: JobStatus.processing, startedAt: new Date() },
    });

    try {
      const result = this.transformService.transform(records, mappings, schemaFields);

      let outputContent: string;
      switch (outputFormat) {
        case FileFormat.csv:
          outputContent = this.transformService.exportToCsv(result.valid);
          break;
        case FileFormat.json:
          outputContent = this.transformService.exportToJson(result.valid);
          break;
        case FileFormat.xml:
          outputContent = this.transformService.exportToXml(result.valid);
          break;
        default:
          outputContent = this.transformService.exportToJson(result.valid);
      }

      const outputKey = `output-${conversionId}.${outputFormat}`;
      this.storageService.writeFile(outputKey, outputContent);

      await this.prisma.conversion.update({
        where: { id: conversionId },
        data: {
          status: JobStatus.completed,
          completedAt: new Date(),
          validRecords: result.valid.length,
          invalidRecords: result.invalid.length,
          outputFileKey: outputKey,
          errorLog: result.invalid.length > 0
            ? (result.invalid.slice(0, 100).map((i) => ({ errors: i.errors })) as object[])
            : undefined,
        },
      });

      this.logger.log(`Conversion ${conversionId} completed: ${result.valid.length} valid, ${result.invalid.length} invalid`);
    } catch (error) {
      this.logger.error(`Conversion ${conversionId} failed:`, error);
      await this.prisma.conversion.update({
        where: { id: conversionId },
        data: {
          status: JobStatus.failed,
          completedAt: new Date(),
          errorLog: [{ message: error instanceof Error ? error.message : 'Unknown error' }] as object[],
        },
      });
      throw error;
    }
  }
}
