import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { UsersModule } from './modules/users/users.module';
import { DocumentTypesModule } from './modules/document-types/document-types.module';
import { SchemaModule } from './modules/schema/schema.module';
import { MappingTemplatesModule } from './modules/mapping-templates/mapping-templates.module';
import { FilesModule } from './modules/files/files.module';
import { ConversionsModule } from './modules/conversions/conversions.module';
import { ApiKeysModule } from './modules/api-keys/api-keys.module';
import { BillingModule } from './modules/billing/billing.module';
import { PublicApiModule } from './modules/public-api/public-api.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    BullModule.forRootAsync({
      useFactory: () => ({
        redis: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379', 10),
        },
      }),
    }),
    PrismaModule,
    AuthModule,
    TenantsModule,
    UsersModule,
    DocumentTypesModule,
    SchemaModule,
    MappingTemplatesModule,
    FilesModule,
    ConversionsModule,
    ApiKeysModule,
    BillingModule,
    PublicApiModule,
  ],
})
export class AppModule {}
