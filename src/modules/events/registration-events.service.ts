import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, FindOptionsWhere } from 'typeorm';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { RegistrationEventEntity } from './entities/registration-event.entity';
import { RegistrationEventStatus } from './entities/registration-event-status.enum';
import { EventCategoryEntity } from './entities/event-category.entity';
import { ParticipantEntity } from './entities/participant.entity';
import { CreateRegistrationEventDto } from './dto/create-registration-event.dto';
import { UpdateRegistrationEventDto } from './dto/update-registration-event.dto';
import { ReregisterDto } from './dto/reregister.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ResponseMeta } from '../../common/type/response';

@Injectable()
export class RegistrationEventsService {
  constructor(
    @InjectRepository(RegistrationEventEntity)
    private readonly registrationRepo: Repository<RegistrationEventEntity>,
    @InjectRepository(EventCategoryEntity)
    private readonly eventCategoryRepo: Repository<EventCategoryEntity>,
    @InjectRepository(ParticipantEntity)
    private readonly participantRepo: Repository<ParticipantEntity>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Pastikan masih ada slot PAID untuk kategori ini.
   * Melempar BadRequestException jika (jumlah PAID + 1) > max_participant.
   * @param eventCategoryId - ID kategori event
   * @param excludeRegistrationId - ID registrasi yang dianggap belum PAID (untuk update)
   */
  private async ensurePaidSlotAvailable(
    eventCategoryId: string,
    excludeRegistrationId?: string,
  ): Promise<void> {
    const category = await this.eventCategoryRepo.findOne({
      where: { id: eventCategoryId },
      select: ['id', 'maxParticipant'],
    });
    if (!category) {
      throw new NotFoundException('Event category not found');
    }
    const max = category.maxParticipant;
    if (max == null) return;

    const qb = this.registrationRepo
      .createQueryBuilder('r')
      .where('r.event_category_id = :eventCategoryId', { eventCategoryId })
      .andWhere('r.status = :status', {
        status: RegistrationEventStatus.PAID,
      });
    if (excludeRegistrationId)
      qb.andWhere('r.id != :id', { id: excludeRegistrationId });
    const count = await qb.getCount();
    if (count + 1 > max) {
      throw new BadRequestException(
        `Kuota peserta untuk kategori ini sudah penuh (max ${max})`,
      );
    }
  }

  /** Generate trx code: TRX- + 6 chars dengan kombinasi angka dan huruf (min 1 alpha, min 1 digit) */
  private generateTrxCode(): string {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const digit = '0123456789';
    const all = alpha + digit;
    const parts = [
      alpha.charAt(Math.floor(Math.random() * alpha.length)),
      digit.charAt(Math.floor(Math.random() * digit.length)),
    ];
    for (let i = 0; i < 4; i++) {
      parts.push(all.charAt(Math.floor(Math.random() * all.length)));
    }
    for (let i = parts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [parts[i], parts[j]] = [parts[j], parts[i]];
    }
    return 'TRX-' + parts.join('');
  }

  /** Mengembalikan trx_code unik (belum dipakai di DB). Untuk dipakai satu batch registrasi. */
  async getUniqueTrxCode(): Promise<string> {
    let trxCode = this.generateTrxCode();
    let exists = await this.registrationRepo.findOne({ where: { trxCode } });
    while (exists) {
      trxCode = this.generateTrxCode();
      exists = await this.registrationRepo.findOne({ where: { trxCode } });
    }
    return trxCode;
  }

  async create(dto: CreateRegistrationEventDto) {
    const status = dto.status ?? RegistrationEventStatus.PENDING;
    if (status === RegistrationEventStatus.PAID) {
      await this.ensurePaidSlotAvailable(dto.event_category_id);
    }
    const now = new Date();
    const expiryHours =
      Number(this.configService.get('REGISTRATION_EXPIRY_HOURS')) || 12;
    const expiredAt = new Date(now.getTime() + expiryHours * 60 * 60 * 1000);
    let trxCode: string;
    if (dto.trx_code) {
      trxCode = dto.trx_code;
    } else {
      trxCode = this.generateTrxCode();
      let exists = await this.registrationRepo.findOne({
        where: { trxCode },
      });
      while (exists) {
        trxCode = this.generateTrxCode();
        exists = await this.registrationRepo.findOne({ where: { trxCode } });
      }
    }
    const reg = this.registrationRepo.create({
      eventCategoryId: dto.event_category_id,
      trxCode,
      name: dto.name,
      phone: dto.phone,
      expiredAt,
      timeReregistration: dto.time_reregistration
        ? new Date(dto.time_reregistration)
        : null,
      status,
    });
    const saved = await this.registrationRepo.save(reg);
    return instanceToPlain(plainToInstance(RegistrationEventEntity, saved), {
      excludeExtraneousValues: true,
    }) as Record<string, unknown>;
  }

  async findAll(
    paginationDto: PaginationDto,
    eventCategoryId?: string,
    eventId?: string,
  ) {
    const { page = 1, limit = 10, keyword } = paginationDto;
    const skip = (page - 1) * limit;

    const baseWhere: FindOptionsWhere<RegistrationEventEntity> = {};
    if (eventCategoryId != null) baseWhere.eventCategoryId = eventCategoryId;
    if (eventId != null) baseWhere.eventCategory = { eventId };

    let where:
      | FindOptionsWhere<RegistrationEventEntity>
      | FindOptionsWhere<RegistrationEventEntity>[] = baseWhere;
    if (keyword?.trim()) {
      const k = `%${keyword.trim()}%`;
      where = [
        { ...baseWhere, name: ILike(k) },
        { ...baseWhere, trxCode: ILike(k) },
        { ...baseWhere, phone: ILike(k) },
      ];
    }

    const [list, total] = await this.registrationRepo.findAndCount({
      skip,
      take: limit,
      where,
      relations: ['eventCategory', 'eventCategory.event'],
      order: { createdAt: 'DESC' },
    });

    const data = list.map((r) => {
      const plain = instanceToPlain(
        plainToInstance(RegistrationEventEntity, r),
        { excludeExtraneousValues: true },
      ) as Record<string, unknown>;
      plain.trx_code = r.trxCode ?? null;
      if (r.eventCategory) {
        plain.event_category = {
          id: r.eventCategory.id,
          name: r.eventCategory.name,
        };
        if (r.eventCategory.event) {
          const ev = r.eventCategory.event;
          plain.event = {
            id: ev.id,
            name: ev.name,
            date:
              ev.date instanceof Date
                ? ev.date.toISOString().slice(0, 10)
                : ((ev.date as string)?.slice(0, 10) ?? null),
          };
        } else {
          plain.event = null;
        }
      } else {
        plain.event = null;
      }
      return plain;
    });
    const totalPage = Math.ceil(total / limit);
    const meta: ResponseMeta = { page, limit, total, total_page: totalPage };

    return { data, meta };
  }

  /**
   * List semua registrasi dengan trx_code yang sama.
   */
  async findAllByTrxCode(trxCode: string): Promise<Record<string, unknown>[]> {
    const regs = await this.registrationRepo.find({
      where: { trxCode },
      relations: ['eventCategory', 'eventCategory.event'],
      order: { createdAt: 'ASC' },
    });
    return regs.map((reg) => {
      const plain = instanceToPlain(
        plainToInstance(RegistrationEventEntity, reg),
        { excludeExtraneousValues: true },
      ) as Record<string, unknown>;
      if (reg.eventCategory) {
        plain.event_category = {
          id: reg.eventCategory.id,
          name: reg.eventCategory.name,
        };
        if (reg.eventCategory.event) {
          const ev = reg.eventCategory.event;
          plain.event = {
            id: ev.id,
            name: ev.name,
            date:
              ev.date instanceof Date
                ? ev.date.toISOString().slice(0, 10)
                : ((ev.date as string)?.slice(0, 10) ?? null),
          };
        } else {
          plain.event = null;
        }
      } else {
        plain.event = null;
      }
      return plain;
    });
  }

  async findOne(id: string) {
    const reg = await this.registrationRepo.findOne({
      where: { id },
      relations: ['eventCategory', 'eventCategory.event'],
    });
    if (!reg) throw new NotFoundException('Registration event not found');
    const plain = instanceToPlain(
      plainToInstance(RegistrationEventEntity, reg),
      { excludeExtraneousValues: true },
    ) as Record<string, unknown>;
    if (reg.eventCategory) {
      plain.event_category = {
        id: reg.eventCategory.id,
        name: reg.eventCategory.name,
      };
      if (reg.eventCategory.event) {
        const ev = reg.eventCategory.event;
        plain.event = {
          id: ev.id,
          name: ev.name,
          date:
            ev.date instanceof Date
              ? ev.date.toISOString().slice(0, 10)
              : ((ev.date as string)?.slice(0, 10) ?? null),
        };
      } else {
        plain.event = null;
      }
    } else {
      plain.event = null;
    }
    return plain;
  }

  /**
   * Update status semua registrasi dengan trx_code yang sama.
   * Jika status = PAID, cek kuota per kategori (ensurePaidSlotAvailable) untuk tiap registrasi.
   */
  async updateStatusByTrxCode(
    trxCode: string,
    status: RegistrationEventStatus,
  ): Promise<Record<string, unknown>[]> {
    const regs = await this.registrationRepo.find({
      where: { trxCode },
      relations: ['eventCategory', 'eventCategory.event'],
    });
    if (!regs.length) {
      throw new NotFoundException(
        `Registrasi dengan trx_code "${trxCode}" tidak ditemukan`,
      );
    }
    if (status === RegistrationEventStatus.PAID) {
      for (const reg of regs) {
        await this.ensurePaidSlotAvailable(reg.eventCategoryId, reg.id);
      }
    }
    for (const reg of regs) {
      reg.status = status;
    }
    const saved = await this.registrationRepo.save(regs);
    return saved.map((r) =>
      instanceToPlain(plainToInstance(RegistrationEventEntity, r), {
        excludeExtraneousValues: true,
      }),
    ) as Record<string, unknown>[];
  }

  async update(id: string, dto: UpdateRegistrationEventDto) {
    const reg = await this.registrationRepo.findOne({ where: { id } });
    if (!reg) throw new NotFoundException('Registration event not found');

    if (dto.event_category_id !== undefined)
      reg.eventCategoryId = dto.event_category_id;
    if (dto.name !== undefined) reg.name = dto.name;
    if (dto.phone !== undefined) reg.phone = dto.phone;

    if (dto.time_reregistration !== undefined)
      reg.timeReregistration = dto.time_reregistration
        ? new Date(dto.time_reregistration)
        : null;
    // Jika sudah PAID (success), status tidak boleh diubah; data lain tetap bisa di-update
    if (
      dto.status !== undefined &&
      reg.status !== RegistrationEventStatus.PAID
    ) {
      if (dto.status === RegistrationEventStatus.PAID) {
        const categoryId = dto.event_category_id ?? reg.eventCategoryId;
        await this.ensurePaidSlotAvailable(categoryId, reg.id);
      }
      reg.status = dto.status;
    }

    const updated = await this.registrationRepo.save(reg);
    return instanceToPlain(plainToInstance(RegistrationEventEntity, updated), {
      excludeExtraneousValues: true,
    }) as Record<string, unknown>;
  }

  async remove(id: string) {
    const reg = await this.registrationRepo.findOne({ where: { id } });
    if (!reg) throw new NotFoundException('Registration event not found');
    await this.registrationRepo.remove(reg);
    return { message: 'Registration event deleted successfully' };
  }

  /**
   * Reregister: set time_reregistration = now dan buat participant dari form.
   * Hanya untuk status PAID. Participant pakai event_category_id dari registrasi.
   */
  async reregister(id: string, dto: ReregisterDto) {
    const reg = await this.registrationRepo.findOne({ where: { id } });
    if (!reg) throw new NotFoundException('Registration event not found');
    if (reg.status !== RegistrationEventStatus.PAID) {
      throw new BadRequestException(
        'Hanya registrasi dengan status PAID yang dapat reregister',
      );
    }
    reg.timeReregistration = new Date();
    await this.registrationRepo.save(reg);

    const participant = this.participantRepo.create({
      eventCategoryId: reg.eventCategoryId,
      name: dto.name ?? reg.name,
      birdName: dto.bird_name ?? null,
      address: dto.address ?? null,
      position: dto.position ?? null,
    });
    await this.participantRepo.save(participant);

    return this.findOne(id);
  }
}
