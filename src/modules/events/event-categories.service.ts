import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ResponseMeta } from '../../common/type/response';
import { CreateEventCategoryDto } from './dto/create-event-category.dto';
import { UpdateEventCategoryDto } from './dto/update-event-category.dto';
import { EventCategoryEntity } from './entities/event-category.entity';
import { RegistrationEventEntity } from './entities/registration-event.entity';

@Injectable()
export class EventCategoriesService {
  constructor(
    @InjectRepository(EventCategoryEntity)
    private readonly categoryRepo: Repository<EventCategoryEntity>,
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
  ) {}

  async create(dto: CreateEventCategoryDto) {
    const category = this.categoryRepo.create({
      eventId: dto.event_id,
      name: dto.name,
      price: dto.price ?? 0,
      maxParticipant: dto.max_participant ?? null,
      description: dto.description,
    });
    const saved = await this.categoryRepo.save(category);
    const withEvent = await this.categoryRepo.findOne({
      where: { id: saved.id },
      relations: ['event'],
    });

    const plain = instanceToPlain(
      plainToInstance(EventCategoryEntity, withEvent ?? saved),
      { excludeExtraneousValues: true },
    ) as Record<string, unknown>;
    plain.created_at = saved.createdAt ?? plain.created_at ?? null;
    plain.updated_at = saved.updatedAt ?? plain.updated_at ?? null;
    plain.max_participant =
      saved.maxParticipant ?? plain.max_participant ?? null;
    plain.event = plain.event ?? null;
    return plain;
  }

  async findAll(paginationDto: PaginationDto, eventId?: string) {
    const { page = 1, limit = 10, keyword } = paginationDto;
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<EventCategoryEntity> = {};
    if (eventId != null) where.eventId = eventId;
    if (keyword?.trim()) {
      where.name = ILike(`%${keyword.trim()}%`);
    }

    const [categories, total] = await this.categoryRepo.findAndCount({
      skip,
      take: limit,
      where,
      relations: ['event'],
      order: { createdAt: 'DESC' },
    });

    const data = categories.map((c) => {
      const plain = instanceToPlain(plainToInstance(EventCategoryEntity, c), {
        excludeExtraneousValues: true,
      }) as Record<string, unknown>;
      plain.created_at = c.createdAt ?? plain.created_at ?? null;
      plain.updated_at = c.updatedAt ?? plain.updated_at ?? null;
      plain.max_participant = c.maxParticipant ?? plain.max_participant ?? null;
      plain.event = plain.event ?? null;
      return plain;
    });
    const totalPage = Math.ceil(total / limit);
    const meta: ResponseMeta = { page, limit, total, total_page: totalPage };

    return { data, meta };
  }

  async findOne(id: string) {
    const category = await this.categoryRepo.findOne({
      where: { id },
      relations: ['event'],
    });
    if (!category) throw new NotFoundException('Event category not found');
    const plain = instanceToPlain(
      plainToInstance(EventCategoryEntity, category),
      { excludeExtraneousValues: true },
    ) as Record<string, unknown>;
    plain.created_at = category.createdAt ?? plain.created_at ?? null;
    plain.updated_at = category.updatedAt ?? plain.updated_at ?? null;
    plain.max_participant =
      category.maxParticipant ?? plain.max_participant ?? null;
    plain.event = plain.event ?? null;
    return plain;
  }

  async update(id: string, dto: UpdateEventCategoryDto) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Event category not found');

    console.log(dto.max_participant);
    if (dto.max_participant !== undefined)
      category.maxParticipant = dto.max_participant;
    if (dto.event_id !== undefined) category.eventId = dto.event_id;
    if (dto.name !== undefined) category.name = dto.name;
    if (dto.price !== undefined) category.price = dto.price;
    if (dto.description !== undefined) category.description = dto.description;

    const updated = await this.categoryRepo.save(category);
    const withEvent = await this.categoryRepo.findOne({
      where: { id: updated.id },
      relations: ['event'],
    });
    const plain = instanceToPlain(
      plainToInstance(EventCategoryEntity, withEvent ?? updated),
      { excludeExtraneousValues: true },
    ) as Record<string, unknown>;
    plain.created_at = updated.createdAt ?? plain.created_at ?? null;
    plain.updated_at = updated.updatedAt ?? plain.updated_at ?? null;
    plain.max_participant =
      updated.maxParticipant ?? plain.max_participant ?? null;
    plain.event = plain.event ?? null;
    return plain;
  }

  async remove(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('Event category not found');
    await this.categoryRepo.remove(category);
    return { message: 'Event category deleted successfully' };
  }
}
