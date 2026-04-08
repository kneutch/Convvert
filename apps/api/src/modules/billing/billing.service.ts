import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  async getSubscription(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { plan: true, stripeCustomerId: true, stripeSubscriptionId: true },
    });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async getPlans() {
    return [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        features: ['10 conversions/month', '5 document types', '2 team members', 'CSV & JSON support'],
        limits: { conversions: 10, documentTypes: 5, users: 2 },
      },
      {
        id: 'pro',
        name: 'Pro',
        price: 49,
        features: ['1000 conversions/month', 'Unlimited document types', '10 team members', 'All formats', 'API access'],
        limits: { conversions: 1000, documentTypes: -1, users: 10 },
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        price: null,
        features: ['Unlimited conversions', 'Unlimited everything', 'SSO', 'SLA', 'Dedicated support'],
        limits: { conversions: -1, documentTypes: -1, users: -1 },
      },
    ];
  }
}
