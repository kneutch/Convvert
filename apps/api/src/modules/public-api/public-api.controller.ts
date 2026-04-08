import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { ConversionsService } from '../conversions/conversions.service';
import { CreateConversionDto } from '../conversions/dto/create-conversion.dto';

interface ApiKeyRequest {
  tenantId: string;
  user?: { id: string };
}

@ApiTags('public-api')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('public')
export class PublicApiController {
  constructor(private conversionsService: ConversionsService) {}

  @Post('convert')
  @UseInterceptors(FileInterceptor('file'))
  async convert(
    @Body() dto: CreateConversionDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 50 * 1024 * 1024 })],
      }),
    )
    file: Express.Multer.File,
    @Request() req: ApiKeyRequest,
  ) {
    return this.conversionsService.create(dto, file, req.tenantId, 'api');
  }

  @Get('conversions/:id')
  getConversion(@Param('id') id: string, @Request() req: ApiKeyRequest) {
    return this.conversionsService.findById(id, req.tenantId);
  }
}
