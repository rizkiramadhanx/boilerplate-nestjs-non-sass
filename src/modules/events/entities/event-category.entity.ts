import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude, Expose, Transform } from 'class-transformer';
import { EventEntity } from './event.entity';
import { ParticipantEntity } from './participant.entity';
import { RegistrationEventEntity } from './registration-event.entity';
import { AssessmentEntity } from './assessment.entity';

@Entity('event_category')
export class EventCategoryEntity {
  @PrimaryGeneratedColumn('uuid')
  @Expose({ name: 'id' })
  id: string;

  @Column({ name: 'event_id', type: 'uuid' })
  @Expose({ name: 'event_id' })
  eventId: string;

  @Column({ type: 'varchar', length: 255 })
  @Expose({ name: 'name' })
  name: string;

  @Column({ type: 'int', default: 0 })
  @Expose({ name: 'price' })
  price: number;

  @Column({ name: 'max_participant', type: 'int', nullable: true })
  @Expose({ name: 'max_participant' })
  maxParticipant: number | null;

  @Column({ type: 'text', nullable: true })
  @Expose({ name: 'description' })
  description: string;

  @ManyToOne(() => EventEntity, (event) => event.eventCategories)
  @JoinColumn({ name: 'event_id' })
  /** Event detail (termasuk created_at, updated_at) */
  @Expose({ name: 'event' })
  @Transform(({ value }: { value?: EventEntity }) => {
    if (!value) return null;
    const toIso = (d: Date | string | null | undefined) =>
      d == null ? null : typeof d === 'string' ? d : (d as Date).toISOString();
    return {
      id: value.id,
      name: value.name,
      date:
        value.date != null
          ? typeof value.date === 'string'
            ? value.date
            : (value.date as Date).toISOString().slice(0, 10)
          : null,
      address: value.address ?? null,
      address_url: value.addressUrl ?? null,
      image_background: value.imageBackground ?? null,
      description: value.description ?? null,
      brochure: value.brochure ?? null,
      created_at: toIso(value.createdAt),
      updated_at: toIso(value.updatedAt),
    };
  })
  event: EventEntity;

  @OneToMany(
    () => ParticipantEntity,
    (participant) => participant.eventCategory,
  )
  @Exclude()
  participants: ParticipantEntity[];

  @OneToMany(() => RegistrationEventEntity, (reg) => reg.eventCategory)
  @Exclude()
  registrationEvents: RegistrationEventEntity[];

  @OneToMany(() => AssessmentEntity, (p) => p.eventCategory)
  @Exclude()
  assessmentList: AssessmentEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  @Expose({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  @Expose({ name: 'updated_at' })
  updatedAt: Date;
}
