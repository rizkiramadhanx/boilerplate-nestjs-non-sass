import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssessmentEntity } from './entities/assessment.entity';
import { ParticipantEntity } from './entities/participant.entity';
import { EventCategoryEntity } from './entities/event-category.entity';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';

/**
 * Tidak ada bobot juri: tiap juri kasih nilai 1 per nominasi.
 * Nilai max peserta = jumlah juri. Satu juara bisa diisi beberapa peserta (peringkat sama).
 */
export interface RankingItem {
  participant_id: string;
  position: number | null;
  total_skor: number | null;
  ranking: number | null;
  name: string | null;
}

export interface RecapPointItem {
  point: number;
  position: number[];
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

  /**
   * Validates that every position in value exists as participant.position in the event category.
   * @throws BadRequestException if any position is not found
   */
  private async validatePositionsExist(
    eventCategoryId: string,
    value: number[],
  ): Promise<void> {
    if (!Array.isArray(value) || value.length === 0) return;
    const participants = await this.participantRepo.find({
      where: { eventCategoryId },
      select: ['position'],
    });
    const existingPositions = new Set(
      participants
        .map((p) => p.position)
        .filter((pos): pos is number => pos != null),
    );
    const invalid = value.filter((pos) => !existingPositions.has(pos));
    if (invalid.length > 0) {
      throw new BadRequestException(
        `Posisi tidak ditemukan di kategori event ini: ${invalid.join(', ')}. Posisi yang valid: ${[...existingPositions].sort((a, b) => a - b).join(', ') || 'tidak ada'}`,
      );
    }
  }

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

    const value = Array.isArray(dto.value) ? dto.value : null;
    if (value && value.length > 0) {
      await this.validatePositionsExist(eventCategoryId, value);
    }

    const assessment = this.assessmentRepo.create({
      eventCategoryId,
      name: dto.name != null ? String(dto.name).trim() || null : null,
      value,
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
    // Jika field tidak dicantumkan di body → set null (timpa nilai lama)
    p.name =
      dto.name === undefined
        ? null
        : dto.name != null
          ? String(dto.name).trim() || null
          : null;
    const value =
      dto.value === undefined
        ? null
        : Array.isArray(dto.value)
          ? dto.value
          : null;
    if (value && value.length > 0) {
      await this.validatePositionsExist(p.eventCategoryId, value);
    }
    p.value = value;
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
   * Process ranking: Rekap Ajuan Juri → Rekap Point.
   * Tidak ada bobot juri: tiap juri kasih nilai 1 per nominasi. Nilai max = jumlah juri.
   * Satu juara bisa diisi beberapa peserta (skor sama = peringkat sama).
   *
   * @returns `ranking` - daftar peserta beserta skor & ranking (dense rank).
   *          `recap_point` - rekap point: tiap entry berisi `point` (jumlah juri yang memilih)
   *          dan `position` (nomor urut peserta yang mendapat point tersebut), diurutkan desc by point.
   */
  async processRanking(
    eventCategoryId: string,
  ): Promise<{ ranking: RankingItem[]; recap_point: RecapPointItem[] }> {
    const category = await this.eventCategoryRepo.findOne({
      where: { id: eventCategoryId },
    });
    if (!category) throw new NotFoundException('Event category not found');

    const participants = await this.participantRepo.find({
      where: { eventCategoryId },
    });
    const positionToParticipant = new Map<number, ParticipantEntity>();
    for (const p of participants) {
      if (p.position != null) {
        const pos =
          typeof p.position === 'number'
            ? p.position
            : parseInt(String(p.position), 10);
        if (!Number.isNaN(pos)) positionToParticipant.set(pos, p);
      }
    }

    const assessmentList = await this.assessmentRepo.find({
      where: { eventCategoryId },
    });

    // Hitung skor per position (berapa juri yang memilih position ini); lalu map ke participant_id
    const scoreByPosition = new Map<number, number>();
    for (const row of assessmentList) {
      const raw = Array.isArray(row.value) ? row.value : [];
      const positions = raw
        .map((v) => (typeof v === 'number' ? v : parseInt(String(v), 10)))
        .filter((v) => !Number.isNaN(v));
      const uniquePositions = [...new Set(positions)];
      for (const pos of uniquePositions) {
        scoreByPosition.set(pos, (scoreByPosition.get(pos) ?? 0) + 1);
      }
    }

    const items = Array.from(scoreByPosition.entries())
      .map(([pos, total_skor]) => {
        const participant = positionToParticipant.get(pos);
        return participant
          ? { participant_id: participant.id, total_skor }
          : null;
      })
      .filter(
        (x): x is { participant_id: string; total_skor: number } => x != null,
      )
      .sort((a, b) => b.total_skor - a.total_skor);

    let currentRank = 1;
    const rankingResult: RankingItem[] = items.map((item, index) => {
      if (index > 0 && item.total_skor < items[index - 1].total_skor) {
        currentRank = currentRank + 1;
      }
      const participant = participants.find(
        (p) => p.id === item.participant_id,
      );
      return {
        participant_id: item.participant_id,
        position: participant?.position ?? null,
        total_skor: item.total_skor,
        ranking: currentRank,
        name: participant?.name ?? null,
      };
    });

    const rankedIds = new Set(items.map((i) => i.participant_id));

    // Peserta yang tidak ada di list (tidak pernah dinominasikan) → total_skor & ranking null
    for (const participant of participants) {
      if (!rankedIds.has(participant.id)) {
        rankingResult.push({
          participant_id: participant.id,
          position: participant.position ?? null,
          total_skor: null,
          ranking: null,
          name: participant.name ?? null,
        });
      }
    }

    // Map participant_id -> { ranking, score } untuk update ke DB
    const updateMap = new Map<
      string,
      { ranking: number | null; score: number | null }
    >();
    for (const r of rankingResult) {
      updateMap.set(r.participant_id, {
        ranking: r.ranking ?? null,
        score: r.total_skor ?? null,
      });
    }

    // Update table participant: tulis ranking & score by ID (eksplisit per participant)
    for (const participant of participants) {
      const data = updateMap.get(participant.id);
      const ranking = data?.ranking ?? null;
      const score = data?.score ?? null;
      await this.participantRepo.update(
        { id: participant.id },
        { ranking, score },
      );
    }

    const recapPointMap = new Map<number, number[]>();
    for (const [pos, score] of scoreByPosition.entries()) {
      const arr = recapPointMap.get(score) ?? [];
      arr.push(pos);
      recapPointMap.set(score, arr);
    }
    const recap_point: RecapPointItem[] = Array.from(recapPointMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([point, positions]) => ({
        point,
        position: positions.sort((a, b) => a - b),
      }));

    return { ranking: rankingResult, recap_point };
  }
}
