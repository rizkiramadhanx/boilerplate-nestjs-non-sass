import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEntity } from './entities/event.entity';
import { EventCategoryEntity } from './entities/event-category.entity';
import { ParticipantEntity } from './entities/participant.entity';
import { RegistrationEventEntity } from './entities/registration-event.entity';
import { HistoryRegistrationEntity } from './entities/history-registration.entity';
import { AssessmentEntity } from './entities/assessment.entity';
import { EventsService } from './events.service';
import { EventsUploadService } from './events-upload.service';
import { EventCategoriesService } from './event-categories.service';
import { RegistrationEventsService } from './registration-events.service';
import { RegistrationEventsCron } from './registration-events.cron';
import { EventsController } from './events.controller';
import { EventCategoriesController } from './event-categories.controller';
import { RegistrationEventsController } from './registration-events.controller';
import { ParticipantsService } from './participants.service';
import { ParticipantsController } from './participants.controller';
import { AssessmentService } from './assessment.service';
import { AssessmentController } from './assessment.controller';
import { LogsModule } from '../logs/logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EventEntity,
      ParticipantEntity,
      RegistrationEventEntity,
      HistoryRegistrationEntity,
      AssessmentEntity,
      EventCategoryEntity,
    ]),
    LogsModule,
  ],
  controllers: [
    EventsController,
    EventCategoriesController,
    RegistrationEventsController,
    ParticipantsController,
    AssessmentController,
  ],
  providers: [
    EventsService,
    EventsUploadService,
    EventCategoriesService,
    RegistrationEventsService,
    ParticipantsService,
    RegistrationEventsCron,
    AssessmentService,
  ],
  exports: [
    TypeOrmModule,
    EventsService,
    EventCategoriesService,
    RegistrationEventsService,
    ParticipantsService,
    AssessmentService,
  ],
})
export class EventsModule {}
