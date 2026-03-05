import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../users/entities/user.entity';
import { EventEntity } from '../events/entities/event.entity';
import { EventCategoryEntity } from '../events/entities/event-category.entity';
import { RegistrationEventEntity } from '../events/entities/registration-event.entity';
import { FinancialEntity } from '../financial/entities/financial.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      EventEntity,
      EventCategoryEntity,
      RegistrationEventEntity,
      FinancialEntity,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
