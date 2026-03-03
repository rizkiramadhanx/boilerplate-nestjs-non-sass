import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('financial')
export class FinancialEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'trx_code', type: 'varchar', length: 20, nullable: true })
  trxCode: string | null;

  @Column({ name: 'event_id', type: 'uuid' })
  eventId: string;

  @Column({ name: 'event_name', type: 'varchar', length: 255 })
  eventName: string;

  @Column({ name: 'event_category_id', type: 'uuid' })
  eventCategoryId: string;

  @Column({ name: 'event_category_name', type: 'varchar', length: 255 })
  eventCategoryName: string;

  @Column({ name: 'name_person', type: 'varchar', length: 255 })
  namePerson: string;

  @Column({ type: 'varchar', length: 50 })
  phone: string;

  @Column({ name: 'paid_datetime', type: 'timestamptz', nullable: true })
  paidDatetime: Date | null;

  @Column({ type: 'int', default: 0 })
  price: number;

  @Column({ name: 'registration_event_id', type: 'uuid', nullable: true })
  registrationEventId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
