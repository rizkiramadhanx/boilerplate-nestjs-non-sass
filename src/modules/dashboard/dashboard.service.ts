import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/entities/user.entity';
import { EventEntity } from '../events/entities/event.entity';
import { RegistrationEventEntity } from '../events/entities/registration-event.entity';
import { EventCategoryEntity } from '../events/entities/event-category.entity';
import { RegistrationEventStatus } from '../events/entities/registration-event-status.enum';
import { FinancialEntity } from '../financial/entities/financial.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(EventEntity)
    private readonly eventRepo: Repository<EventEntity>,
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
    @InjectRepository(EventCategoryEntity)
    private readonly eventCategoryRepo: Repository<EventCategoryEntity>,
    @InjectRepository(FinancialEntity)
    private readonly financialRepo: Repository<FinancialEntity>,
  ) {}

  /** Total count user */
  async getUsersCount(): Promise<{ count: number }> {
    const count = await this.userRepo.count();
    return { count };
  }

  /** Event counts: past, all, upcoming */
  async getEventsCount(): Promise<{
    past: number;
    all: number;
    upcoming: number;
  }> {
    const now = new Date();
    const [past, all, upcoming] = await Promise.all([
      this.eventRepo
        .createQueryBuilder('e')
        .where('e.date < :now', { now })
        .getCount(),
      this.eventRepo.count(),
      this.eventRepo
        .createQueryBuilder('e')
        .where('e.date >= :now', { now })
        .getCount(),
    ]);
    return { past, all, upcoming };
  }

  /** Summary: tiket terjual, jumlah event, sum pendapatan */
  async getSummary(): Promise<{
    tiket_terjual: number;
    jumlah_event: number;
    sum_pendapatan: number;
  }> {
    const [tiket_terjual, jumlah_event, revenueResult] = await Promise.all([
      this.registrationRepo.count({
        where: { status: RegistrationEventStatus.PAID },
      }),
      this.eventRepo.count(),
      this.financialRepo
        .createQueryBuilder('f')
        .select('COALESCE(SUM(f.price), 0)', 'total')
        .getRawOne<{ total: string }>(),
    ]);

    return {
      tiket_terjual,
      jumlah_event,
      sum_pendapatan: parseInt(revenueResult?.total ?? '0', 10),
    };
  }

  /** Registration counts by status (pending, rejected, expired, paid), optional event_id filter */
  async getRegistrationStats(eventId?: string): Promise<{
    pending: number;
    rejected: number;
    expired: number;
    paid: number;
    total: number;
  }> {
    const qb = this.registrationRepo
      .createQueryBuilder('r')
      .select('r.status', 'status')
      .addSelect('COUNT(r.id)', 'cnt');

    if (eventId) {
      qb.innerJoin(
        EventCategoryEntity,
        'ec',
        'ec.id = r.event_category_id AND ec.event_id = :eventId',
        { eventId },
      );
    }

    qb.groupBy('r.status');
    const rows = await qb.getRawMany<{ status: string; cnt: string }>();

    const result = {
      pending: 0,
      rejected: 0,
      expired: 0,
      paid: 0,
      total: 0,
    };

    for (const row of rows) {
      const count = parseInt(row.cnt, 10) || 0;
      result.total += count;
      if (row.status === RegistrationEventStatus.PENDING)
        result.pending = count;
      else if (row.status === RegistrationEventStatus.REJECTED)
        result.rejected = count;
      else if (row.status === RegistrationEventStatus.EXPIRED)
        result.expired = count;
      else if (row.status === RegistrationEventStatus.PAID) result.paid = count;
    }

    return result;
  }
}
