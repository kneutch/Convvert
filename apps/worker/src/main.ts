import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(WorkerModule);
  const logger = new Logger('Worker');
  logger.log('Convvert Worker started, listening for jobs...');
  await app.init();
}

bootstrap();
