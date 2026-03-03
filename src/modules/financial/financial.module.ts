import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinancialEntity } from './entities/financial.entity';
import { RegistrationEventEntity } from '../events/entities/registration-event.entity';
import { FinancialController } from './financial.controller';
import { FinancialService } from './financial.service';
import { LogsModule } from '../logs/logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FinancialEntity, RegistrationEventEntity]),
    LogsModule,
  ],
  controllers: [FinancialController],
  providers: [FinancialService],
  exports: [FinancialService],
})
export class FinancialModule {}
