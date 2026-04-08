import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateConversionDto } from './dto/create-conversion.dto';
import { FilesService } from '../files/files.service';
import { transformRecords } from './transform/transform.engine';
import { exportToCsv } from './transform/exporters/csv.exporter';
import { exportToJson } from './transform/exporters/json.exporter';
import { exportToXml } from './transform/exporters/xml.exporter';
import { FileFormat, JobStatus, FieldMapping, SchemaField } from '@convvert/shared';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ConversionsService {
  constructor(
    private prisma: PrismaService,
    private filesService: FilesService,
    @InjectQueue('conversions') private conversionsQueue: Queue,
  ) {}

  async findAll(tenantId: string) {
    return this.prisma.conversion.findMany({
      where: { tenantId },
      include: {
        mappingTemplate: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const conversion = await this.prisma.conversion.findFirst({
      where: { id, tenantId },
      include: {
        mappingTemplate: {
          include: {
            targetDocumentType: { include: { fields: true } },
            mappings: true,
          },
        },
        user: { select: { firstName: true, lastName: true } },
      },
    });
    if (!conversion) throw new NotFoundException('Conversion not found');
    return conversion;
  }

  async create(
    dto: CreateConversionDto,
    file: Express.Multer.File,
    tenantId: string,
    userId: string,
  ) {
    const template = await this.prisma.mappingTemplate.findFirst({
      where: { id: dto.mappingTemplateId, tenantId },
      include: {
        targetDocumentType: { include: { fields: { orderBy: { order: 'asc' } } } },
        mappings: { orderBy: { order: 'asc' } },
      },
    });
    if (!template) throw new NotFoundException('Mapping template not found');

    const parsed = await this.filesService.parseFile(file.buffer, file.mimetype, file.originalname);

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const inputKey = `${Date.now()}-${safeName}`;
    fs.writeFileSync(path.join(uploadsDir, inputKey), file.buffer);

    const conversion = await this.prisma.conversion.create({
      data: {
        tenantId,
        userId,
        mappingTemplateId: dto.mappingTemplateId,
        inputFormat: parsed.format,
        outputFormat: dto.outputFormat,
        status: JobStatus.pending,
        inputFileKey: inputKey,
        totalRecords: parsed.totalRecords,
      },
    });

    await this.conversionsQueue.add('process', {
      conversionId: conversion.id,
      records: parsed.records,
      mappings: template.mappings,
      schemaFields: template.targetDocumentType.fields,
      outputFormat: dto.outputFormat,
    });

    return conversion;
  }

  async processConversion(
    conversionId: string,
    records: Record<string, unknown>[],
    mappings: FieldMapping[],
    schemaFields: SchemaField[],
    outputFormat: FileFormat,
  ) {
    await this.prisma.conversion.update({
      where: { id: conversionId },
      data: { status: JobStatus.processing, startedAt: new Date() },
    });

    try {
      const result = transformRecords(records, mappings, schemaFields);

      let outputContent: string;
      switch (outputFormat) {
        case FileFormat.csv:
          outputContent = exportToCsv(result.valid);
          break;
        case FileFormat.json:
          outputContent = exportToJson(result.valid);
          break;
        case FileFormat.xml:
          outputContent = exportToXml(result.valid);
          break;
        default:
          outputContent = exportToJson(result.valid);
      }

      const uploadsDir = path.join(process.cwd(), 'uploads');
      const outputKey = `output-${conversionId}.${outputFormat}`;
      fs.writeFileSync(path.join(uploadsDir, outputKey), outputContent);

      await this.prisma.conversion.update({
        where: { id: conversionId },
        data: {
          status: JobStatus.completed,
          completedAt: new Date(),
          validRecords: result.valid.length,
          invalidRecords: result.invalid.length,
          outputFileKey: outputKey,
          errorLog: result.invalid.length > 0
            ? result.invalid.slice(0, 100).map((i) => ({ errors: i.errors })) as unknown[]
            : undefined,
        },
      });
    } catch (error) {
      await this.prisma.conversion.update({
        where: { id: conversionId },
        data: {
          status: JobStatus.failed,
          completedAt: new Date(),
          errorLog: [{ message: error instanceof Error ? error.message : 'Unknown error' }] as unknown[],
        },
      });
      throw error;
    }
  }

  async downloadOutput(id: string, tenantId: string): Promise<{ content: string; format: string }> {
    const conversion = await this.findById(id, tenantId);
    if (conversion.status !== JobStatus.completed || !conversion.outputFileKey) {
      throw new BadRequestException('Output not ready');
    }

    const filePath = path.join(process.cwd(), 'uploads', conversion.outputFileKey);
    const content = fs.readFileSync(filePath, 'utf-8');
    return { content, format: conversion.outputFormat };
  }
}
