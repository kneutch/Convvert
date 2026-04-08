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
import { DocumentTypesService } from './document-types.service';
import { CreateDocumentTypeDto } from './dto/create-document-type.dto';
import { UpdateDocumentTypeDto } from './dto/update-document-type.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role, JwtPayload } from '@convvert/shared';

@ApiTags('document-types')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('document-types')
export class DocumentTypesController {
  constructor(private documentTypesService: DocumentTypesService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.documentTypesService.findAll(user.tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.documentTypesService.findById(id, user.tenantId);
  }

  @Post()
  @Roles(Role.editor, Role.admin, Role.owner)
  create(@Body() dto: CreateDocumentTypeDto, @CurrentUser() user: JwtPayload) {
    return this.documentTypesService.create(dto, user.tenantId);
  }

  @Patch(':id')
  @Roles(Role.editor, Role.admin, Role.owner)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDocumentTypeDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.documentTypesService.update(id, dto, user.tenantId);
  }

  @Delete(':id')
  @Roles(Role.editor, Role.admin, Role.owner)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.documentTypesService.remove(id, user.tenantId);
  }
}
