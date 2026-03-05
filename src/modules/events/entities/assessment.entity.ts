import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Expose } from 'class-transformer';
import { EventCategoryEntity } from './event-category.entity';

@Entity('assessment')
export class AssessmentEntity {
  @PrimaryGeneratedColumn('uuid')
  @Expose({ name: 'id' })
  id: string;

  @Column({ name: 'event_category_id', type: 'uuid' })
  @Expose({ name: 'event_category_id' })
  eventCategoryId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Expose({ name: 'name' })
  name: string | null;

  /** Array of participant positions (1st choice, 2nd, 3rd). Filled from participant.position. */
  @Column({ type: 'json', nullable: true })
  @Expose({ name: 'value' })
  value: number[] | null;

  @ManyToOne(() => EventCategoryEntity, (ec) => ec.assessmentList)
  @JoinColumn({ name: 'event_category_id' })
  eventCategory: EventCategoryEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  @Expose({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  @Expose({ name: 'updated_at' })
  updatedAt: Date;
}
