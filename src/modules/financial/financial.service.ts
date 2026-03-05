import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { FinancialEntity } from './entities/financial.entity';
import { RegistrationEventEntity } from '../events/entities/registration-event.entity';
import { RegistrationEventStatus } from '../events/entities/registration-event-status.enum';
import { EventCategoryEntity } from '../events/entities/event-category.entity';
import { EventEntity } from '../events/entities/event.entity';

/**
 * Satu baris data financial (tabular): tanpa key, urutan kolom tetap.
 * [id, trx_code, event_id, event_name, event_category_id, event_category_name, name_person, phone, paid_datetime, price]
 */
export type FinancialRow = [
  string,
  string | null,
  string,
  string | null,
  string,
  string | null,
  string | null,
  string | null,
  string | null,
  number,
];

export interface FinancialRowObject {
  id: string;
  trx_code: string | null;
  event_id: string;
  event_name: string | null;
  event_category_id: string;
  event_category_name: string | null;
  name_person: string | null;
  phone: string | null;
  paid_datetime: string | null;
  price: number;
}

@Injectable()
export class FinancialService {
  constructor(
    @InjectRepository(FinancialEntity)
    private readonly financialRepo: Repository<FinancialEntity>,
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
  ) {}

  /**
   * Process: clear data financial untuk event_id, lalu sync PAID registrations event tersebut, return data tabular. eventId required.
   */
  async processDataByEvent(eventId: string): Promise<FinancialRow[]> {
    await this.financialRepo.delete({ eventId });
    const paidRegs = await this.registrationRepo.find({
      where: {
        status: RegistrationEventStatus.PAID,
        eventCategory: { eventId },
      },
      relations: ['eventCategory', 'eventCategory.event'],
    });
    for (const reg of paidRegs) {
      const ec = reg.eventCategory as EventCategoryEntity;
      const event = ec?.event as EventEntity | undefined;
      const row = this.financialRepo.create({
        trxCode: reg.trxCode ?? null,
        eventId: ec?.eventId ?? event?.id ?? '',
        eventName: event?.name ?? null,
        eventCategoryId: ec?.id ?? reg.eventCategoryId,
        eventCategoryName: ec?.name ?? null,
        namePerson: reg.name ?? null,
        phone: reg.phone ?? null,
        paidDatetime: new Date(),
        price: ec?.price ?? 0,
        registrationEventId: reg.id,
      });
      await this.financialRepo.save(row);
    }
    const list = await this.financialRepo.find({
      where: { eventId },
      order: { paidDatetime: 'DESC', createdAt: 'DESC' },
    });
    return list.map((r) => this.toRow(r));
  }

  private toRow(r: FinancialEntity): FinancialRow {
    const paidDatetime =
      r.paidDatetime != null
        ? typeof r.paidDatetime === 'string'
          ? r.paidDatetime
          : (r.paidDatetime as Date).toISOString()
        : null;
    return [
      r.id,
      r.trxCode ?? null,
      r.eventId,
      r.eventName ?? null,
      r.eventCategoryId,
      r.eventCategoryName ?? null,
      r.namePerson ?? null,
      r.phone ?? null,
      paidDatetime,
      r.price ?? 0,
    ];
  }

  private toRowObject(r: FinancialEntity): FinancialRowObject {
    const paidDatetime =
      r.paidDatetime != null
        ? typeof r.paidDatetime === 'string'
          ? r.paidDatetime
          : (r.paidDatetime as Date).toISOString()
        : null;
    return {
      id: r.id,
      trx_code: r.trxCode ?? null,
      event_id: r.eventId,
      event_name: r.eventName ?? null,
      event_category_id: r.eventCategoryId,
      event_category_name: r.eventCategoryName ?? null,
      name_person: r.namePerson ?? null,
      phone: r.phone ?? null,
      paid_datetime: paidDatetime,
      price: r.price ?? 0,
    };
  }

  /**
   * Find all financial rows (dengan key). Filter by event_id dan/atau event_category_id.
   */
  async findAll(
    eventId?: string,
    eventCategoryId?: string,
  ): Promise<FinancialRowObject[]> {
    const where: FindOptionsWhere<FinancialEntity> = {};
    if (eventId) where.eventId = eventId;
    if (eventCategoryId) where.eventCategoryId = eventCategoryId;
    const list = await this.financialRepo.find({
      where,
      order: { paidDatetime: 'DESC', createdAt: 'DESC' },
    });
    return list.map((r) => this.toRowObject(r));
  }

  /**
   * Find all financial untuk satu event, dikelompokkan per event_category.
   * data = array of object dengan key (id, trx_code, event_id, ...) untuk dipakai di page.
   */
  async findAllByEvent(eventId: string): Promise<{
    event: { id: string; name: string | null };
    sum_ticket: number;
    sum_price: number;
    sum_event_category: number;
    event_category: Array<{
      event_category: { id: string; name: string | null };
      data: FinancialRowObject[];
    }>;
  }> {
    const list = await this.financialRepo.find({
      where: { eventId },
      order: {
        eventCategoryId: 'ASC',
        paidDatetime: 'DESC',
        createdAt: 'DESC',
      },
    });
    const eventName = list[0]?.eventName ?? null;
    const byCategory = new Map<
      string,
      { name: string | null; rows: FinancialEntity[] }
    >();
    for (const r of list) {
      const key = r.eventCategoryId;
      if (!byCategory.has(key)) {
        byCategory.set(key, { name: r.eventCategoryName ?? null, rows: [] });
      }
      byCategory.get(key)!.rows.push(r);
    }
    const event_category = Array.from(byCategory.entries()).map(
      ([id, { name, rows }]) => ({
        event_category: { id, name },
        data: rows.map((r) => this.toRowObject(r)),
      }),
    );
    const sum_ticket = list.length;
    const sum_price = list.reduce((acc, r) => acc + (r.price ?? 0), 0);
    const sum_event_category = byCategory.size;
    return {
      event: { id: eventId, name: eventName },
      sum_ticket,
      sum_price,
      sum_event_category,
      event_category,
    };
  }

  /**
   * Hapus baris financial by id.
   */
  async remove(id: string): Promise<{ message: string }> {
    const row = await this.financialRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('Financial record not found');
    await this.financialRepo.remove(row);
    return { message: 'Deleted successfully' };
  }
}
