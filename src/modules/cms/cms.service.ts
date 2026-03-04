import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { EventEntity } from '../events/entities/event.entity';
import { RegistrationEventsService } from '../events/registration-events.service';
import { ParticipantsService } from '../events/participants.service';
import { EventCategoriesService } from '../events/event-categories.service';
import { RegisterEventDto } from './dto/register-event.dto';

export type CmsEventFilter = 'all' | 'ended' | 'akan_mulai';

function toPlainEvent(e: EventEntity): Record<string, unknown> {
  const plain = instanceToPlain(plainToInstance(EventEntity, e), {
    excludeExtraneousValues: true,
  }) as Record<string, unknown>;
  plain.image_background = e.imageBackground ?? null;
  plain.brochure = e.brochure ?? null;
  plain.created_at =
    e.createdAt != null
      ? typeof e.createdAt === 'string'
        ? e.createdAt
        : (e.createdAt as Date).toISOString()
      : null;
  plain.updated_at =
    e.updatedAt != null
      ? typeof e.updatedAt === 'string'
        ? e.updatedAt
        : (e.updatedAt as Date).toISOString()
      : null;
  plain.date =
    e.date != null
      ? typeof e.date === 'string'
        ? (e.date as string).slice(0, 10)
        : (e.date as Date).toISOString().slice(0, 10)
      : null;
  return plain;
}

@Injectable()
export class CmsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventRepo: Repository<EventEntity>,
    private readonly registrationEventsService: RegistrationEventsService,
    private readonly participantsService: ParticipantsService,
    private readonly eventCategoriesService: EventCategoriesService,
  ) {}

  /**
   * Public: get all events with filter all | ended | akan_mulai
   */
  async getEvents(filter: CmsEventFilter = 'all') {
    const now = new Date();
    const qb = this.eventRepo.createQueryBuilder('e').orderBy('e.date', 'DESC');

    if (filter === 'ended') {
      qb.andWhere('e.date < :now', { now });
    } else if (filter === 'akan_mulai') {
      qb.andWhere('e.date >= :now', { now });
    }

    const events = await qb.getMany();
    const data = events.map((e) => toPlainEvent(e));
    return { data };
  }

  /**
   * Public: daftar event (create registration dengan status PENDING).
   * Body: name, phone, data: [{ id_event_category, qty }, ...].
   * Semua registrasi dalam satu request pakai trx_code yang sama.
   */
  async registerEvent(dto: RegisterEventDto) {
    const trxCode = await this.registrationEventsService.getUniqueTrxCode();
    const registrations: Record<string, unknown>[] = [];
    for (const item of dto.data) {
      for (let i = 0; i < item.qty; i++) {
        const reg = await this.registrationEventsService.create({
          event_category_id: item.id_event_category,
          name: dto.name,
          phone: dto.phone,
          trx_code: trxCode,
        });
        registrations.push(reg);
      }
    }
    return { trx_code: trxCode, registrations };
  }

  /**
   * Public: get participants grouped by event category for an event.
   */
  async getParticipantsByEvent(eventId: string) {
    return this.participantsService.findAllByEvent(eventId);
  }

  /**
   * Public: get event categories by event ID.
   */
  async getEventCategoriesByEvent(eventId: string) {
    const result = await this.eventCategoriesService.findAll(
      { page: 1, limit: 500 },
      eventId,
    );
    return result.data;
  }
}
