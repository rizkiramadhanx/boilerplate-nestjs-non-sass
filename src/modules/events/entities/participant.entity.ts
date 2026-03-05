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

@Entity('participant')
export class ParticipantEntity {
  @PrimaryGeneratedColumn('uuid')
  @Expose({ name: 'id' })
  id: string;

  @Column({ name: 'event_category_id', type: 'uuid' })
  @Expose({ name: 'event_category_id' })
  eventCategoryId: string;

  @Column({ type: 'varchar', length: 100 })
  @Expose({ name: 'name' })
  name: string;

  @Column({ name: 'bird_name', type: 'varchar', length: 100, nullable: true })
  @Expose({ name: 'bird_name' })
  birdName: string;

  @Column({ type: 'varchar', length: 256, nullable: true })
  @Expose({ name: 'address' })
  address: string;

  @Column({ type: 'int', nullable: true })
  @Expose({ name: 'position' })
  position: number | null;

  @Column({ type: 'int', nullable: true })
  @Expose({ name: 'ranking' })
  ranking: number | null;

  /** Total skor dari assessment (process ranking). Null jika belum/tidak dinominasikan. */
  @Column({ type: 'int', nullable: true })
  @Expose({ name: 'score' })
  score: number | null;

  @ManyToOne(() => EventCategoryEntity, (category) => category.participants)
  @JoinColumn({ name: 'event_category_id' })
  eventCategory: EventCategoryEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  @Expose({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  @Expose({ name: 'updated_at' })
  updatedAt: Date;
}
