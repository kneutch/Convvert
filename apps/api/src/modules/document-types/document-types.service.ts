import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto';
import { UpdateDocumentTypeDto } from './dto/update-document-type.dto';

@Injectable()
export class DocumentTypesService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.documentType.findMany({
      where: { tenantId },
      include: { fields: { orderBy: { order: 'asc' } }, _count: { select: { mappingTemplates: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    const dt = await this.prisma.documentType.findFirst({
      where: { id, tenantId },
      include: { fields: { orderBy: { order: 'asc' } } },
    });
    if (!dt) throw new NotFoundException('Document type not found');
    return dt;
  }

  async create(dto: CreateDocumentTypeDto, tenantId: string) {
    return this.prisma.documentType.create({
      data: { name: dto.name, description: dto.description, tenantId },
      include: { fields: true },
    });
  }

  async update(id: string, dto: UpdateDocumentTypeDto, tenantId: string) {
    await this.findById(id, tenantId);
    return this.prisma.documentType.update({
      where: { id },
      data: dto,
      include: { fields: { orderBy: { order: 'asc' } } },
    });
  }

  async remove(id: string, tenantId: string) {
    await this.findById(id, tenantId);
    await this.prisma.documentType.delete({ where: { id } });
  }
}
