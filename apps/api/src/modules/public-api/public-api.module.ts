import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { PublicApiController } from './public-api.controller';
import { ConversionsModule } from '../conversions/conversions.module';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@Module({
  imports: [
    ConversionsModule,
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [PublicApiController],
  providers: [ApiKeyGuard],
})
export class PublicApiModule {}
