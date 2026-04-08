import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: { _count: { select: { users: true, documentTypes: true, conversions: true } } },
    });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async update(id: string, data: { name?: string }) {
    return this.prisma.tenant.update({ where: { id }, data });
  }

  async getStats(tenantId: string) {
    const [conversions, documentTypes, users] = await Promise.all([
      this.prisma.conversion.count({ where: { tenantId } }),
      this.prisma.documentType.count({ where: { tenantId } }),
      this.prisma.user.count({ where: { tenantId } }),
    ]);

    const recentConversions = await this.prisma.conversion.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        mappingTemplate: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
      },
    });

    return { conversions, documentTypes, users, recentConversions };
  }
}
