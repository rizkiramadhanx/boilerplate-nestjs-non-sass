import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike, Not, IsNull } from 'typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { ParticipantEntity } from './entities/participant.entity';
import { EventCategoryEntity } from './entities/event-category.entity';
import { UpdateParticipantDto } from './dto/update-participant.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ResponseMeta } from '../../common/type/response';

function toPlainParticipant(p: ParticipantEntity): Record<string, unknown> {
  const plain = instanceToPlain(plainToInstance(ParticipantEntity, p), {
    excludeExtraneousValues: true,
  }) as Record<string, unknown>;
  plain.bird_name = p.birdName ?? plain.bird_name ?? null;
  plain.address = p.address ?? plain.address ?? null;
  plain.position = p.position ?? plain.position ?? null;
  plain.ranking = p.ranking ?? plain.ranking ?? null;
  plain.score = p.score ?? plain.score ?? null;
  plain.created_at =
    p.createdAt != null
      ? typeof p.createdAt === 'string'
        ? p.createdAt
        : (p.createdAt as Date).toISOString()
      : null;
  plain.updated_at =
    p.updatedAt != null
      ? typeof p.updatedAt === 'string'
        ? p.updatedAt
        : (p.updatedAt as Date).toISOString()
      : null;
  if (p.eventCategory) {
    plain.event_category = {
      id: p.eventCategory.id,
      name: p.eventCategory.name,
    };
  }
  return plain;
}

@Injectable()
export class ParticipantsService {
  constructor(
    @InjectRepository(ParticipantEntity)
    private readonly participantRepo: Repository<ParticipantEntity>,
    @InjectRepository(EventCategoryEntity)
    private readonly eventCategoryRepo: Repository<EventCategoryEntity>,
  ) {}

  async findAll(
    paginationDto: PaginationDto,
    eventCategoryId?: string,
    eventId?: string,
  ) {
    const { page = 1, limit = 10, keyword } = paginationDto;
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<ParticipantEntity> = {};
    if (eventCategoryId != null) where.eventCategoryId = eventCategoryId;
    if (eventId != null) where.eventCategory = { eventId };
    if (keyword?.trim()) {
      where.name = ILike(`%${keyword.trim()}%`);
    }

    const [list, total] = await this.participantRepo.findAndCount({
      skip,
      take: limit,
      where,
      relations: ['eventCategory'],
      order: { position: 'ASC', createdAt: 'DESC' },
    });

    const data = list.map((p) => toPlainParticipant(p));
    const totalPage = Math.ceil(total / limit);
    const meta: ResponseMeta = { page, limit, total, total_page: totalPage };
    return { data, meta };
  }

  async findAllByEvent(eventId: string) {
    const categories = await this.eventCategoryRepo.find({
      where: { eventId },
      order: { createdAt: 'ASC' },
    });
    const result = await Promise.all(
      categories.map(async (cat) => {
        const participants = await this.participantRepo.find({
          where: { eventCategoryId: cat.id, ranking: Not(IsNull()) },
          relations: ['eventCategory'],
          order: { ranking: 'ASC', createdAt: 'DESC' },
        });
        return {
          event_category: { id: cat.id, name: cat.name },
          data: participants.map((p) => toPlainParticipant(p)),
        };
      }),
    );
    return result;
  }

  async findOne(id: string) {
    const p = await this.participantRepo.findOne({
      where: { id },
      relations: ['eventCategory'],
    });
    if (!p) throw new NotFoundException('Participant not found');
    return toPlainParticipant(p);
  }

  async update(id: string, dto: UpdateParticipantDto) {
    const p = await this.participantRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Participant not found');

    if (dto.event_category_id !== undefined)
      p.eventCategoryId = dto.event_category_id;
    if (dto.name !== undefined) p.name = dto.name;
    if (dto.bird_name !== undefined) p.birdName = dto.bird_name;
    if (dto.address !== undefined) p.address = dto.address;
    if (dto.position !== undefined) p.position = dto.position;
    if (dto.ranking !== undefined) p.ranking = dto.ranking;

    const updated = await this.participantRepo.save(p);
    const withCategory = await this.participantRepo.findOne({
      where: { id: updated.id },
      relations: ['eventCategory'],
    });
    return toPlainParticipant(withCategory ?? updated);
  }

  async remove(id: string) {
    const p = await this.participantRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Participant not found');
    await this.participantRepo.remove(p);
    return { message: 'Participant deleted successfully' };
  }
}
