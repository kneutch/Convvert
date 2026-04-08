import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SchemaService, SchemaFieldDto } from './schema.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role, JwtPayload } from '@convvert/shared';

@ApiTags('schema')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('document-types/:documentTypeId/fields')
export class SchemaController {
  constructor(private schemaService: SchemaService) {}

  @Get()
  getFields(@Param('documentTypeId') id: string, @CurrentUser() user: JwtPayload) {
    return this.schemaService.getFields(id, user.tenantId);
  }

  @Put()
  @Roles(Role.editor, Role.admin, Role.owner)
  upsertFields(
    @Param('documentTypeId') id: string,
    @Body() body: { fields: SchemaFieldDto[] },
    @CurrentUser() user: JwtPayload,
  ) {
    return this.schemaService.upsertFields(id, user.tenantId, body.fields);
  }

  @Post()
  @Roles(Role.editor, Role.admin, Role.owner)
  addField(
    @Param('documentTypeId') id: string,
    @Body() field: SchemaFieldDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.schemaService.addField(id, user.tenantId, field);
  }

  @Patch(':fieldId')
  @Roles(Role.editor, Role.admin, Role.owner)
  updateField(
    @Param('fieldId') fieldId: string,
    @Body() field: Partial<SchemaFieldDto>,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.schemaService.updateField(fieldId, user.tenantId, field);
  }

  @Delete(':fieldId')
  @Roles(Role.editor, Role.admin, Role.owner)
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteField(@Param('fieldId') fieldId: string, @CurrentUser() user: JwtPayload) {
    return this.schemaService.deleteField(fieldId, user.tenantId);
  }
}
