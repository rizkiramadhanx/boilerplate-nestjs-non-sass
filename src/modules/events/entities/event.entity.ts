import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import { EventCategoryEntity } from './event-category.entity';

@Entity('events')
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  @Expose({ name: 'id' })
  id: string;

  @Column({ type: 'varchar', length: 255 })
  @Expose({ name: 'name' })
  name: string;

  @Column({ type: 'timestamptz' })
  @Expose({ name: 'date' })
  date: Date;

  @Column({ type: 'varchar', length: 500 })
  @Expose({ name: 'address' })
  address: string;

  @Column({ name: 'address_url', type: 'varchar', length: 500, nullable: true })
  @Expose({ name: 'address_url' })
  addressUrl: string;

  @Column({
    name: 'image_background',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  @Expose({ name: 'image_background' })
  imageBackground: string;

  @Column({ type: 'text', nullable: true })
  @Expose({ name: 'description' })
  description: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @Expose({ name: 'brochure' })
  brochure: string;

  @OneToMany(() => EventCategoryEntity, (category) => category.event)
  @Exclude()
  eventCategories: EventCategoryEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  @Expose({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  @Expose({ name: 'updated_at' })
  updatedAt: Date;
}
