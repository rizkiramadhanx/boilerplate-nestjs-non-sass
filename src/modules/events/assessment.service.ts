import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssessmentEntity } from './entities/assessment.entity';
import { ParticipantEntity } from './entities/participant.entity';
import { EventCategoryEntity } from './entities/event-category.entity';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';

/** Position weights: 1 = 5 pts, 2 = 3 pts, 3 = 1 pt */
const POSITION_WEIGHT: Record<number, number> = {
  1: 5,
  2: 3,
  3: 1,
};

export interface RankingItem {
  participant_id: string;
  position: number | null;
  total_skor: number;
  ranking: number;
  name?: string;
}

@Injectable()
export class AssessmentService {
  constructor(
    @InjectRepository(AssessmentEntity)
    private readonly assessmentRepo: Repository<AssessmentEntity>,
    @InjectRepository(ParticipantEntity)
    private readonly participantRepo: Repository<ParticipantEntity>,
    @InjectRepository(EventCategoryEntity)
    private readonly eventCategoryRepo: Repository<EventCategoryEntity>,
  ) {}

  async findByEventCategory(eventCategoryId: string) {
    const category = await this.eventCategoryRepo.findOne({
      where: { id: eventCategoryId },
    });
    if (!category) throw new NotFoundException('Event category not found');

    const list = await this.assessmentRepo.find({
      where: { eventCategoryId },
      order: { createdAt: 'ASC' },
    });

    return list.map((p) => ({
      id: p.id,
      event_category_id: p.eventCategoryId,
      name: p.name ?? null,
      value: p.value ?? null,
      created_at: p.createdAt?.toISOString?.() ?? null,
      updated_at: p.updatedAt?.toISOString?.() ?? null,
    }));
  }

  async create(dto: CreateAssessmentDto) {
    const eventCategoryId = dto.event_category_id;
    if (!eventCategoryId)
      throw new NotFoundException('event_category_id is required');
    const category = await this.eventCategoryRepo.findOne({
      where: { id: eventCategoryId },
    });
    if (!category) throw new NotFoundException('Event category not found');

    const assessment = this.assessmentRepo.create({
      eventCategoryId,
      name: dto.name != null ? String(dto.name).trim() || null : null,
      value: Array.isArray(dto.value) ? dto.value : null,
    });
    const saved = await this.assessmentRepo.save(assessment);
    return {
      id: saved.id,
      event_category_id: saved.eventCategoryId,
      name: saved.name ?? null,
      value: saved.value ?? null,
      created_at: saved.createdAt?.toISOString?.() ?? null,
      updated_at: saved.updatedAt?.toISOString?.() ?? null,
    };
  }

  async update(id: string, dto: UpdateAssessmentDto) {
    const p = await this.assessmentRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Assessment not found');
    if (dto.name !== undefined)
      p.name = dto.name != null ? String(dto.name).trim() || null : null;
    if (dto.value !== undefined)
      p.value = Array.isArray(dto.value) ? dto.value : null;
    await this.assessmentRepo.save(p);
    const updated = await this.assessmentRepo.findOne({ where: { id } });
    return {
      id: updated!.id,
      event_category_id: updated!.eventCategoryId,
      name: updated!.name ?? null,
      value: updated!.value ?? null,
      created_at: updated!.createdAt?.toISOString?.() ?? null,
      updated_at: updated!.updatedAt?.toISOString?.() ?? null,
    };
  }

  async remove(id: string) {
    const p = await this.assessmentRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Assessment not found');
    await this.assessmentRepo.remove(p);
    return { message: 'Assessment deleted successfully' };
  }

  /**
   * Calculate contest ranking from assessment data.
   * Each row = one judge: name = judge label, value = array of participant positions [1st, 2nd, 3rd].
   * Weights: index 0 = 5 pts, 1 = 3 pts, 2 = 1 pt. Tie-break: more nominations; then more 1st-place votes.
   */
  async processRanking(eventCategoryId: string): Promise<RankingItem[]> {
    const category = await this.eventCategoryRepo.findOne({
      where: { id: eventCategoryId },
    });
    if (!category) throw new NotFoundException('Event category not found');

    const participants = await this.participantRepo.find({
      where: { eventCategoryId },
    });
    const positionToParticipant = new Map<number, ParticipantEntity>();
    for (const p of participants) {
      if (p.position != null) positionToParticipant.set(p.position, p);
    }

    const assessmentList = await this.assessmentRepo.find({
      where: { eventCategoryId },
    });

    const map = new Map<
      string,
      { totalSkor: number; countNominasi: number; countPosisi1: number }
    >();

    for (const row of assessmentList) {
      const positions = Array.isArray(row.value) ? row.value : [];
      positions.forEach((participantPosition, index) => {
        const participant = positionToParticipant.get(participantPosition);
        if (!participant) return;
        const posisi = index + 1;
        const poin = POSITION_WEIGHT[posisi] ?? 0;
        const id = participant.id;
        const existing = map.get(id);
        if (existing) {
          existing.totalSkor += poin;
          existing.countNominasi += 1;
          if (posisi === 1) existing.countPosisi1 += 1;
        } else {
          map.set(id, {
            totalSkor: poin,
            countNominasi: 1,
            countPosisi1: posisi === 1 ? 1 : 0,
          });
        }
      });
    }

    const items = Array.from(map.entries()).map(([participant_id, data]) => ({
      participant_id,
      total_skor: data.totalSkor,
      count_nominasi: data.countNominasi,
      count_posisi_1: data.countPosisi1,
    }));

    items.sort((a, b) => {
      if (b.total_skor !== a.total_skor) return b.total_skor - a.total_skor;
      if (b.count_nominasi !== a.count_nominasi)
        return b.count_nominasi - a.count_nominasi;
      return b.count_posisi_1 - a.count_posisi_1;
    });

    const rankingResult: RankingItem[] = items.map((item, index) => {
      const participant = participants.find(
        (p) => p.id === item.participant_id,
      );
      return {
        participant_id: item.participant_id,
        position: participant?.position ?? null,
        total_skor: item.total_skor,
        ranking: index + 1,
        name: participant?.name,
      };
    });

    for (const row of rankingResult) {
      const participant = participants.find((p) => p.id === row.participant_id);
      if (participant) {
        participant.ranking = row.ranking;
        await this.participantRepo.save(participant);
      }
    }

    return rankingResult;
  }
}
