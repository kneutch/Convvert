import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@convvert/shared';

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private tenantsService: TenantsService) {}

  @Get('current')
  getCurrent(@CurrentUser() user: JwtPayload) {
    return this.tenantsService.findById(user.tenantId);
  }

  @Get('stats')
  getStats(@CurrentUser() user: JwtPayload) {
    return this.tenantsService.getStats(user.tenantId);
  }

  @Patch('current')
  update(@CurrentUser() user: JwtPayload, @Body() body: { name?: string }) {
    return this.tenantsService.update(user.tenantId, body);
  }
}
