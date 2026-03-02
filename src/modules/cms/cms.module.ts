import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEntity } from '../events/entities/event.entity';
import { EventsModule } from '../events/events.module';
import { CmsController } from './cms.controller';
import { CmsService } from './cms.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([EventEntity]),
    EventsModule,
  ],
  controllers: [CmsController],
  providers: [CmsService],
})
export class CmsModule {}
