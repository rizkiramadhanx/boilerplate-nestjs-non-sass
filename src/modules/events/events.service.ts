import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindOptionsWhere } from 'typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { EventEntity } from './entities/event.entity';
import { EventsUploadService } from './events-upload.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ResponseMeta } from '../../common/type/response';

/** Ensure image_background, brochure, created_at, updated_at always present in response */
function withEventMedia<T extends Record<string, unknown>>(obj: T): T {
  return {
    ...obj,
    image_background: obj.image_background ?? null,
    brochure: obj.brochure ?? null,
    created_at: obj.created_at ?? null,
    updated_at: obj.updated_at ?? null,
  } as T;
}

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventRepo: Repository<EventEntity>,
    private readonly eventsUploadService: EventsUploadService,
  ) {}

  async create(dto: CreateEventDto) {
    const event = this.eventRepo.create({
      name: dto.name,
      date: new Date(dto.date),
      address: dto.address,
      addressUrl: dto.address_url,
      imageBackground: dto.image_background,
      description: dto.description,
      brochure: dto.brochure,
    });
    const saved = await this.eventRepo.save(event);
    const plain = instanceToPlain(plainToInstance(EventEntity, saved), {
      excludeExtraneousValues: true,
    }) as Record<string, unknown>;
    // Pastikan media & timestamp selalu dari entity (serialization kadang tidak memetakan snake_case kolom)
    plain.image_background =
      saved.imageBackground ?? plain.image_background ?? null;
    plain.brochure = saved.brochure ?? plain.brochure ?? null;
    plain.created_at = saved.createdAt ?? plain.created_at ?? null;
    plain.updated_at = saved.updatedAt ?? plain.updated_at ?? null;
    return withEventMedia(plain);
  }

  async findAll(paginationDto: PaginationDto) {
    const { page = 1, limit = 10, keyword } = paginationDto;
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<EventEntity> = {};
    if (keyword?.trim()) {
      where.name = ILike(`%${keyword.trim()}%`);
    }

    const [events, total] = await this.eventRepo.findAndCount({
      skip,
      take: limit,
      where,
      order: { createdAt: 'DESC' },
    });

    const data = events.map((e) => {
      const plain = instanceToPlain(plainToInstance(EventEntity, e), {
        excludeExtraneousValues: true,
      }) as Record<string, unknown>;
      plain.image_background =
        e.imageBackground ?? plain.image_background ?? null;
      plain.brochure = e.brochure ?? plain.brochure ?? null;
      plain.created_at = e.createdAt ?? plain.created_at ?? null;
      plain.updated_at = e.updatedAt ?? plain.updated_at ?? null;
      return withEventMedia(plain);
    }) as Record<string, unknown>[];
    const totalPage = Math.ceil(total / limit);
    const meta: ResponseMeta = { page, limit, total, total_page: totalPage };

    return { data, meta };
  }

  async findOne(id: string) {
    const event = await this.eventRepo.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    const plain = instanceToPlain(plainToInstance(EventEntity, event), {
      excludeExtraneousValues: true,
    }) as Record<string, unknown>;
    plain.image_background =
      event.imageBackground ?? plain.image_background ?? null;
    plain.brochure = event.brochure ?? plain.brochure ?? null;
    plain.created_at = event.createdAt ?? plain.created_at ?? null;
    plain.updated_at = event.updatedAt ?? plain.updated_at ?? null;
    return withEventMedia(plain);
  }

  async update(id: string, dto: UpdateEventDto) {
    const event = await this.eventRepo.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');

    if (dto.name !== undefined) event.name = dto.name;
    if (dto.date !== undefined) event.date = new Date(dto.date);
    if (dto.address !== undefined) event.address = dto.address;
    if (dto.address_url !== undefined) event.addressUrl = dto.address_url;
    if (dto.image_background !== undefined) {
      this.eventsUploadService.deleteEventFileIfLocal(event.imageBackground);
      event.imageBackground = dto.image_background;
    }
    if (dto.description !== undefined) event.description = dto.description;
    if (dto.brochure !== undefined) {
      this.eventsUploadService.deleteEventFileIfLocal(event.brochure);
      event.brochure = dto.brochure;
    }

    const updated = await this.eventRepo.save(event);
    const plain = instanceToPlain(plainToInstance(EventEntity, updated), {
      excludeExtraneousValues: true,
    }) as Record<string, unknown>;
    plain.image_background =
      updated.imageBackground ?? plain.image_background ?? null;
    plain.brochure = updated.brochure ?? plain.brochure ?? null;
    plain.created_at = updated.createdAt ?? plain.created_at ?? null;
    plain.updated_at = updated.updatedAt ?? plain.updated_at ?? null;
    return withEventMedia(plain);
  }

  async remove(id: string) {
    const event = await this.eventRepo.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    this.eventsUploadService.deleteEventFileIfLocal(event.imageBackground);
    this.eventsUploadService.deleteEventFileIfLocal(event.brochure);
    await this.eventRepo.remove(event);
    return { message: 'Event deleted successfully' };
  }
}
