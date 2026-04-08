import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMappingTemplateDto } from './dto/create-mapping-template.dto';

@Injectable()
export class MappingTemplatesService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.mappingTemplate.findMany({
      where: { tenantId },
      include: {
        targetDocumentType: { select: { id: true, name: true } },
        _count: { select: { mappings: true, conversions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const template = await this.prisma.mappingTemplate.findFirst({
      where: { id, tenantId },
      include: {
        targetDocumentType: { include: { fields: { orderBy: { order: 'asc' } } } },
        mappings: { orderBy: { order: 'asc' } },
      },
    });
    if (!template) throw new NotFoundException('Mapping template not found');
    return template;
  }

  async create(dto: CreateMappingTemplateDto, tenantId: string) {
    return this.prisma.mappingTemplate.create({
      data: {
        name: dto.name,
        description: dto.description,
        sourceFormatHint: dto.sourceFormatHint,
        targetDocumentTypeId: dto.targetDocumentTypeId,
        tenantId,
        mappings: dto.mappings
          ? {
              create: dto.mappings.map((m, idx) => ({
                sourceField: m.sourceField,
                targetFieldId: m.targetFieldId,
                targetFieldKey: m.targetFieldKey,
                expression: m.expression as object,
                order: m.order ?? idx,
              })),
            }
          : undefined,
      },
      include: {
        targetDocumentType: { include: { fields: true } },
        mappings: true,
      },
    });
  }

  async update(id: string, dto: Partial<CreateMappingTemplateDto>, tenantId: string) {
    await this.findById(id, tenantId);

    if (dto.mappings !== undefined) {
      await this.prisma.fieldMapping.deleteMany({ where: { mappingTemplateId: id } });
    }

    return this.prisma.mappingTemplate.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        sourceFormatHint: dto.sourceFormatHint,
        mappings: dto.mappings
          ? {
              create: dto.mappings.map((m, idx) => ({
                sourceField: m.sourceField,
                targetFieldId: m.targetFieldId,
                targetFieldKey: m.targetFieldKey,
                expression: m.expression as object,
                order: m.order ?? idx,
              })),
            }
          : undefined,
      },
      include: {
        targetDocumentType: { include: { fields: true } },
        mappings: true,
      },
    });
  }

  async remove(id: string, tenantId: string) {
    await this.findById(id, tenantId);
    await this.prisma.mappingTemplate.delete({ where: { id } });
  }
}
