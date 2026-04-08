import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SchemaField, FieldType } from '@convvert/shared';

export interface SchemaFieldDto {
  name: string;
  key: string;
  type: FieldType;
  required?: boolean;
  description?: string;
  enumValues?: string[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
  defaultValue?: unknown;
  order?: number;
}

@Injectable()
export class SchemaService {
  constructor(private prisma: PrismaService) {}

  async getFields(documentTypeId: string, tenantId: string): Promise<SchemaField[]> {
    const dt = await this.prisma.documentType.findFirst({
      where: { id: documentTypeId, tenantId },
      include: { fields: { orderBy: { order: 'asc' } } },
    });
    if (!dt) throw new NotFoundException('Document type not found');
    return dt.fields as unknown as SchemaField[];
  }

  async upsertFields(documentTypeId: string, tenantId: string, fields: SchemaFieldDto[]) {
    const dt = await this.prisma.documentType.findFirst({
      where: { id: documentTypeId, tenantId },
    });
    if (!dt) throw new NotFoundException('Document type not found');

    await this.prisma.schemaField.deleteMany({ where: { documentTypeId } });

    const created = await Promise.all(
      fields.map((f, idx) =>
        this.prisma.schemaField.create({
          data: {
            name: f.name,
            key: f.key,
            type: f.type,
            required: f.required ?? false,
            description: f.description,
            enumValues: f.enumValues ?? [],
            minLength: f.minLength,
            maxLength: f.maxLength,
            minimum: f.minimum,
            maximum: f.maximum,
            pattern: f.pattern,
            defaultValue: f.defaultValue !== undefined ? JSON.stringify(f.defaultValue) : undefined,
            order: f.order ?? idx,
            documentTypeId,
          },
        }),
      ),
    );

    return created;
  }

  async addField(documentTypeId: string, tenantId: string, field: SchemaFieldDto) {
    const dt = await this.prisma.documentType.findFirst({
      where: { id: documentTypeId, tenantId },
    });
    if (!dt) throw new NotFoundException('Document type not found');

    const count = await this.prisma.schemaField.count({ where: { documentTypeId } });

    return this.prisma.schemaField.create({
      data: {
        ...field,
        required: field.required ?? false,
        enumValues: field.enumValues ?? [],
        order: field.order ?? count,
        documentTypeId,
      },
    });
  }

  async updateField(fieldId: string, tenantId: string, field: Partial<SchemaFieldDto>) {
    const existing = await this.prisma.schemaField.findFirst({
      where: { id: fieldId, documentType: { tenantId } },
    });
    if (!existing) throw new NotFoundException('Field not found');

    return this.prisma.schemaField.update({ where: { id: fieldId }, data: field });
  }

  async deleteField(fieldId: string, tenantId: string) {
    const existing = await this.prisma.schemaField.findFirst({
      where: { id: fieldId, documentType: { tenantId } },
    });
    if (!existing) throw new NotFoundException('Field not found');
    await this.prisma.schemaField.delete({ where: { id: fieldId } });
  }
}
