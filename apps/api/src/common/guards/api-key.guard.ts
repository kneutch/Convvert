import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'] as string;

    if (!apiKey) {
      throw new UnauthorizedException('API key required');
    }

    const prefix = apiKey.substring(0, 8);
    const keys = await this.prisma.apiKey.findMany({
      where: {
        keyPrefix: prefix,
        isActive: true,
      },
      include: { tenant: true },
    });

    for (const key of keys) {
      const valid = await bcrypt.compare(apiKey, key.keyHash);
      if (valid) {
        if (key.expiresAt && key.expiresAt < new Date()) {
          throw new UnauthorizedException('API key expired');
        }

        await this.prisma.apiKey.update({
          where: { id: key.id },
          data: { lastUsedAt: new Date() },
        });

        request.tenantId = key.tenantId;
        request.apiKey = key;
        return true;
      }
    }

    throw new UnauthorizedException('Invalid API key');
  }
}
