import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistrationEventEntity } from './entities/registration-event.entity';
import { RegistrationEventStatus } from './entities/registration-event-status.enum';

/**
 * Cron jobs untuk registration events.
 * Memindahkan logika scheduled task keluar dari RegistrationEventsService.
 */
@Injectable()
export class RegistrationEventsCron {
  constructor(
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
  ) {}

  /**
   * Ubah status ke EXPIRED hanya untuk registrasi PENDING yang expired_at sudah lewat. Setiap 5 menit.
   */
  @Cron('*/5 * * * *')
  async markExpiredRegistrations(): Promise<void> {
    const now = new Date();
    await this.registrationRepo
      .createQueryBuilder()
      .update(RegistrationEventEntity)
      .set({ status: RegistrationEventStatus.EXPIRED })
      .where('status = :pending', { pending: RegistrationEventStatus.PENDING })
      .andWhere('expired_at < :now', { now })
      .execute();
  }
}
