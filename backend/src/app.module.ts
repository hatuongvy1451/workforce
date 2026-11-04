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
import { SubscriptionInvoiceModule } from './modules/subscription-invoice.module';
import { SubscriptionModule } from './modules/subscription.module';
import { TaskPaymentModule } from './modules/task-payment.module';
import { ExpenseTransactionModule } from './modules/expense-transaction.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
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
    SubscriptionInvoiceModule,
    SubscriptionModule,
    TaskPaymentModule,
    ExpenseTransactionModule,
  ],
})
export class AppModule {}