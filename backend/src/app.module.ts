import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { UserModule } from './modules/user.module';
import { AuthModule } from './modules/auth.module';
import { TaskModule } from './modules/task.module';
import { CompanyModule } from './modules/company.module';
import { SkillModule } from './modules/skill.module';
import { WorkerModule } from './modules/worker.module';
import { ServiceTypeModule } from './modules/service-type.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    UserModule,
    AuthModule,
    TaskModule,
    CompanyModule,
    SkillModule,
    WorkerModule,
    ServiceTypeModule,
  ],
})
export class AppModule {}