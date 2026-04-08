import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ApiKeysService, CreateApiKeyDto } from './api-keys.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role, JwtPayload } from '@convvert/shared';

@ApiTags('api-keys')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api-keys')
export class ApiKeysController {
  constructor(private apiKeysService: ApiKeysService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.apiKeysService.findAll(user.tenantId);
  }

  @Post()
  @Roles(Role.admin, Role.owner)
  create(@Body() dto: CreateApiKeyDto, @CurrentUser() user: JwtPayload) {
    return this.apiKeysService.create(dto, user.tenantId, user.sub);
  }

  @Patch(':id/revoke')
  @Roles(Role.admin, Role.owner)
  revoke(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.apiKeysService.revoke(id, user.tenantId);
  }

  @Delete(':id')
  @Roles(Role.admin, Role.owner)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.apiKeysService.remove(id, user.tenantId);
  }
}
