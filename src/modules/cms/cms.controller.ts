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
import { createSuccessResponse } from '../../common/type/response';

@Controller('cms')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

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
   * Public API: register event. Body: event_category_id, name, phone. No auth required.
   */
  @Post('register-event')
  async registerEvent(@Body() dto: RegisterEventDto) {
    const data = await this.cmsService.registerEvent(dto);
    return createSuccessResponse('Registration submitted successfully', data);
  }

  /**
   * Public API: get participants by event (grouped by event_category). No auth required.
   */
  @Get('participant/event/:id')
  async getParticipantsByEvent(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.cmsService.getParticipantsByEvent(id);
    return createSuccessResponse('OK', data);
  }
}
