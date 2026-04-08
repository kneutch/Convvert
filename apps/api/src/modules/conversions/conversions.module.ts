import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ConversionsController } from './conversions.controller';
import { ConversionsService } from './conversions.service';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'conversions' }),
    MulterModule.register({ storage: memoryStorage() }),
    FilesModule,
  ],
  controllers: [ConversionsController],
  providers: [ConversionsService],
  exports: [ConversionsService],
})
export class ConversionsModule {}
