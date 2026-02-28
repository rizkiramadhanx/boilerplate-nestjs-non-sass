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
   * Scheduled job: ubah status ke EXPIRED untuk registrasi yang expired_at sudah lewat.
   * Berjalan setiap 5 menit.
   */
  @Cron('*/5 * * * *')
  async markExpiredRegistrations(): Promise<void> {
    const now = new Date();
    const result = await this.registrationRepo
      .createQueryBuilder()
      .update(RegistrationEventEntity)
      .set({ status: RegistrationEventStatus.EXPIRED })
      .where('expired_at < :now', { now })
      .andWhere('expired_at IS NOT NULL')
      .andWhere('status != :expired', {
        expired: RegistrationEventStatus.EXPIRED,
      })
      .execute();

    if (result.affected && result.affected > 0) {
      // Optional: log jika ingin track berapa yang di-update
    }
  }
}
