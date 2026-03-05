import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { EventEntity } from '../events/entities/event.entity';
import { ParticipantEntity } from '../events/entities/participant.entity';
import { RegistrationEventEntity } from '../events/entities/registration-event.entity';
import { RegistrationEventStatus } from '../events/entities/registration-event-status.enum';
import { RegistrationEventsService } from '../events/registration-events.service';
import { ParticipantsService } from '../events/participants.service';
import { EventCategoriesService } from '../events/event-categories.service';
import { AssessmentService } from '../events/assessment.service';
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
    @InjectRepository(ParticipantEntity)
    private readonly participantRepo: Repository<ParticipantEntity>,
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
    private readonly registrationEventsService: RegistrationEventsService,
    private readonly participantsService: ParticipantsService,
    private readonly eventCategoriesService: EventCategoriesService,
    private readonly assessmentService: AssessmentService,
  ) {}

  /**
   * Public: landing page stats — jumlah_pemenang, tiket_terjual, jumlah_event, jumlah_juri.
   */
  async getStats(): Promise<{
    jumlah_pemenang: number;
    tiket_terjual: number;
    jumlah_event: number;
    jumlah_juri: number;
  }> {
    const [jumlah_pemenang, tiket_terjual, jumlah_event] = await Promise.all([
      this.participantRepo.count({ where: { ranking: Not(IsNull()) } }),
      this.registrationRepo.count({
        where: { status: RegistrationEventStatus.PAID },
      }),
      this.eventRepo.count(),
    ]);
    return { jumlah_pemenang, tiket_terjual, jumlah_event, jumlah_juri: 10 };
  }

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
   * Public: get participants by event category ID.
   * Return: { name_event, name_event_category, date, address, list } (list = participants, tanpa field event_category).
   */
  async getParticipantsByEventCategory(eventCategoryId: string) {
    const category = await this.eventCategoriesService.findOne(eventCategoryId);
    const event = category.event as Record<string, unknown> | null;
    const name_event = event?.name ?? null;
    const date =
      event?.date != null
        ? typeof event.date === 'string'
          ? (event.date as string).slice(0, 10)
          : ((event.date as Date)?.toISOString?.()?.slice(0, 10) ?? null)
        : null;
    const address = (event?.address as string) ?? null;
    const name_event_category = (category.name as string) ?? null;

    const { data: rawList } = await this.participantsService.findAll(
      { page: 1, limit: 1000 },
      eventCategoryId,
    );
    const list = rawList
      .map((p: Record<string, unknown>) => {
        const out = { ...p };
        delete out.event_category;
        return out;
      })
      .sort((a, b) => {
        const da = a.created_at
          ? new Date(a.created_at as string).getTime()
          : 0;
        const db = b.created_at
          ? new Date(b.created_at as string).getTime()
          : 0;
        return db - da;
      });

    return {
      name_event,
      name_event_category,
      date,
      address,
      list,
    };
  }

  /**
   * Public: get event category winner view (rekap ajuan juri + daftar pemenang).
   * Return: name_event, name_event_category, date, address, rekap_ajuan_juri (juri + pengajuan_nominasi), list (pemenang urut ranking).
   */
  async getEventCategoryWinner(eventCategoryId: string) {
    const category = await this.eventCategoriesService.findOne(eventCategoryId);
    const event = category.event as Record<string, unknown> | null;
    const name_event = event?.name ?? null;
    const date =
      event?.date != null
        ? typeof event.date === 'string'
          ? (event.date as string).slice(0, 10)
          : ((event.date as Date)?.toISOString?.()?.slice(0, 10) ?? null)
        : null;
    const address = (event?.address as string) ?? null;
    const name_event_category = (category.name as string) ?? null;

    const assessments =
      await this.assessmentService.findByEventCategory(eventCategoryId);
    const rekap_ajuan_juri = assessments.map((a) => ({
      name: a.name ?? null,
      pengajuan_nominasi: Array.isArray(a.value) ? a.value : [],
    }));

    const scoreByPosition = new Map<number, number>();
    for (const a of assessments) {
      const positions = Array.isArray(a.value) ? (a.value as number[]) : [];
      const unique = [...new Set(positions)];
      for (const pos of unique) {
        scoreByPosition.set(pos, (scoreByPosition.get(pos) ?? 0) + 1);
      }
    }
    const recapPointMap = new Map<number, number[]>();
    for (const [pos, score] of scoreByPosition.entries()) {
      const arr = recapPointMap.get(score) ?? [];
      arr.push(pos);
      recapPointMap.set(score, arr);
    }
    const recap_point = Array.from(recapPointMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([point, positions]) => ({
        point,
        position: positions.sort((a, b) => a - b),
      }));

    const { data: rawList } = await this.participantsService.findAll(
      { page: 1, limit: 1000 },
      eventCategoryId,
    );
    const withRanking = (rawList as Record<string, unknown>[]).filter(
      (p) => p.ranking != null,
    );
    const list = withRanking
      .map((p) => {
        const out = { ...p };
        delete out.event_category;
        return out;
      })
      .sort((a, b) => (a.ranking as number) - (b.ranking as number));

    return {
      name_event,
      name_event_category,
      date,
      address,
      rekap_ajuan_juri,
      recap_point,
      list,
    };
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

  /**
   * Public: cek transaksi by trx_code. Return list registrasi dan status (status dari item pertama).
   */
  async checkTrx(trxCode: string) {
    const list = await this.registrationEventsService.findAllByTrxCode(trxCode);
    const status =
      list.length > 0 ? ((list[0].status as string) ?? null) : null;
    return { list, status };
  }

  /**
   * Public: get event category by ID dengan name_event, name_event_category, date, dan list participants.
   */
  async getEventCategoryDetail(id: string) {
    const category = await this.eventCategoriesService.findOne(id);
    const event = category.event as Record<string, unknown> | null;
    const name_event = event?.name ?? null;
    const date =
      event?.date != null
        ? typeof event.date === 'string'
          ? (event.date as string).slice(0, 10)
          : ((event.date as Date)?.toISOString?.()?.slice(0, 10) ?? null)
        : null;
    const address = (event?.address as string) ?? null;
    const name_event_category = (category.name as string) ?? null;

    const { data: rawList } = await this.participantsService.findAll(
      { page: 1, limit: 1000 },
      id,
    );
    const list = rawList
      .map((p: Record<string, unknown>) => {
        const out = { ...p };
        delete out.event_category;
        return out;
      })
      .sort((a, b) => {
        const da = a.created_at
          ? new Date(a.created_at as string).getTime()
          : 0;
        const db = b.created_at
          ? new Date(b.created_at as string).getTime()
          : 0;
        return db - da;
      });

    return {
      name_event,
      name_event_category,
      date,
      address,
      list,
    };
  }
}
