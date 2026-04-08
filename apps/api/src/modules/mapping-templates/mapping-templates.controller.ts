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
import { MappingTemplatesService } from './mapping-templates.service';
import { CreateMappingTemplateDto } from './dto/create-mapping-template.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role, JwtPayload } from '@convvert/shared';

@ApiTags('mapping-templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('mapping-templates')
export class MappingTemplatesController {
  constructor(private mappingTemplatesService: MappingTemplatesService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.mappingTemplatesService.findAll(user.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.mappingTemplatesService.findById(id, user.tenantId);
  }

  @Post()
  @Roles(Role.editor, Role.admin, Role.owner)
  create(@Body() dto: CreateMappingTemplateDto, @CurrentUser() user: JwtPayload) {
    return this.mappingTemplatesService.create(dto, user.tenantId);
  }

  @Patch(':id')
  @Roles(Role.editor, Role.admin, Role.owner)
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateMappingTemplateDto>,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.mappingTemplatesService.update(id, dto, user.tenantId);
  }

  @Delete(':id')
  @Roles(Role.editor, Role.admin, Role.owner)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.mappingTemplatesService.remove(id, user.tenantId);
  }
}
