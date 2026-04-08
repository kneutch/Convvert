import { Module } from '@nestjs/common';
import { MappingTemplatesController } from './mapping-templates.controller';
import { MappingTemplatesService } from './mapping-templates.service';

@Module({
  controllers: [MappingTemplatesController],
  providers: [MappingTemplatesService],
  exports: [MappingTemplatesService],
})
export class MappingTemplatesModule {}
