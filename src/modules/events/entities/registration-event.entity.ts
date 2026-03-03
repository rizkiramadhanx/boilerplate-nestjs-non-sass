import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Expose, Transform } from 'class-transformer';
import { EventCategoryEntity } from './event-category.entity';
import { RegistrationEventStatus } from './registration-event-status.enum';

@Entity('registration_event')
export class RegistrationEventEntity {
  @PrimaryGeneratedColumn('uuid')
  @Expose({ name: 'id' })
  id: string;

  @Column({ name: 'event_category_id', type: 'uuid' })
  @Expose({ name: 'event_category_id' })
  eventCategoryId: string;

  @Column({
    name: 'trx_code',
    type: 'varchar',
    length: 20,
    unique: true,
    nullable: true,
  })
  @Expose({ name: 'trx_code' })
  trxCode: string | null;

  @Column({ type: 'varchar', length: 255 })
  @Expose({ name: 'name' })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  @Expose({ name: 'phone' })
  phone: string;

  @Column({ name: 'expired_at', type: 'timestamptz', nullable: true })
  @Expose({ name: 'expired_at' })
  @Transform(({ value, obj }) => {
    const d = (obj as RegistrationEventEntity)?.expiredAt ?? value;
    return d != null
      ? typeof d === 'string'
        ? d
        : (d as Date).toISOString()
      : null;
  })
  expiredAt: Date | null;

  @Column({ name: 'time_reregistration', type: 'timestamptz', nullable: true })
  @Expose({ name: 'time_reregistration' })
  @Transform(({ value, obj }) => {
    const d = (obj as RegistrationEventEntity)?.timeReregistration ?? value;
    return d != null
      ? typeof d === 'string'
        ? d
        : (d as Date).toISOString()
      : null;
  })
  timeReregistration: Date | null;

  @Column({
    type: 'enum',
    enum: RegistrationEventStatus,
    enumName: 'registration_event_status_enum',
    nullable: true,
    default: RegistrationEventStatus.PENDING,
  })
  @Expose({ name: 'status' })
  status: RegistrationEventStatus;

  @ManyToOne(
    () => EventCategoryEntity,
    (category) => category.registrationEvents,
  )
  @JoinColumn({ name: 'event_category_id' })
  eventCategory: EventCategoryEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  @Expose({ name: 'created_at' })
  @Transform(({ value, obj }) => {
    const d = (obj as RegistrationEventEntity)?.createdAt ?? value;
    return d != null
      ? typeof d === 'string'
        ? d
        : (d as Date).toISOString()
      : null;
  })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  @Expose({ name: 'updated_at' })
  @Transform(({ value, obj }) => {
    const d = (obj as RegistrationEventEntity)?.updatedAt ?? value;
    return d != null
      ? typeof d === 'string'
        ? d
        : (d as Date).toISOString()
      : null;
  })
  updatedAt: Date;
}
