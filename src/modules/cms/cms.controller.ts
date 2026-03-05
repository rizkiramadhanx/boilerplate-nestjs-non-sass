import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CmsService, CmsEventFilter } from './cms.service';
import { RegisterEventDto } from './dto/register-event.dto';
import { CheckTrxDto } from './dto/check-trx.dto';
import { createSuccessResponse } from '../../common/type/response';

@Controller('cms')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  /**
   * Public API: landing page stats. No auth required.
   */
  @Get('stats')
  async getStats() {
    const data = await this.cmsService.getStats();
    return createSuccessResponse('OK', data);
  }

  /**
   * Public API: get all events. No auth required.
   * Query: filter = all | ended | akan_mulai
   */
  @Get('events')
  async getEvents(@Query('filter') filter: CmsEventFilter = 'all') {
    const validFilter: CmsEventFilter =
      filter === 'ended' || filter === 'akan_mulai' ? filter : 'all';
    const result = await this.cmsService.getEvents(validFilter);
    return createSuccessResponse('OK', result);
  }

  /**
   * Public API: register. Body: name, phone, data: [{ id_event_category, qty }]. No auth required.
   */
  @Post('register')
  async register(@Body() dto: RegisterEventDto) {
    const data = await this.cmsService.registerEvent(dto);
    return createSuccessResponse('Registration submitted successfully', data);
  }

  /**
   * Public API: get event categories by event ID. No auth required.
   */
  @Get('event/:id/event-category')
  async getEventCategoriesByEvent(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getEventCategoriesByEvent(id);
    return createSuccessResponse('OK', { data });
  }

  /**
   * Public API: get event category by ID (name_event, name_event_category, date, list participants). No auth required.
   */
  @Get('event-category/:id')
  async getEventCategoryDetail(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getEventCategoryDetail(id);
    return createSuccessResponse('OK', data);
  }

  /**
   * Public API: check transaksi by trx_code. Body: { trx_code }. Return list + status. No auth required.
   */
  @Post('check-trx')
  async checkTrx(@Body() dto: CheckTrxDto) {
    const data = await this.cmsService.checkTrx(dto.trx_code);
    return createSuccessResponse('OK', data);
  }

  /**
   * Public API: get participants by event (grouped by event_category). No auth required.
   */
  @Get('participant/event/:id')
  async getParticipantsByEvent(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getParticipantsByEvent(id);
    return createSuccessResponse('OK', data);
  }

  /**
   * Public API: get participants by event category ID. No auth required.
   */
  @Get('participant/event-category/:id')
  async getParticipantsByEventCategory(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getParticipantsByEventCategory(id);
    return createSuccessResponse('OK', data);
  }

  /**
   * Public API: get event category winner (rekap ajuan juri + daftar pemenang). No auth required.
   */
  @Get('participant/event-category-winner/:id')
  async getEventCategoryWinner(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getEventCategoryWinner(id);
    return createSuccessResponse('OK', data);
  }
}
