import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { createSuccessResponse } from '../../common/type/response';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /** GET /dashboard/summary - tiket terjual, jumlah event, sum pendapatan */
  @Permissions('dashboard:read')
  @Get('summary')
  async getSummary() {
    const result = await this.dashboardService.getSummary();
    return createSuccessResponse('OK', result);
  }

  /** GET /dashboard/users/count - total user count */
  @Permissions('dashboard:read', 'user:read')
  @Get('users/count')
  async getUsersCount() {
    const result = await this.dashboardService.getUsersCount();
    return createSuccessResponse('OK', result);
  }

  /** GET /dashboard/events - past, all, upcoming counts */
  @Permissions('dashboard:read', 'event:read')
  @Get('events')
  async getEvents() {
    const result = await this.dashboardService.getEventsCount();
    return createSuccessResponse('OK', result);
  }

  /** GET /dashboard/registrations?event_id=uuid - counts by status (pending, rejected, expired, paid), optional event_id */
  @Permissions('dashboard:read', 'registration_event:read')
  @Get('registrations')
  async getRegistrations(@Query('event_id') eventId?: string) {
    const result = await this.dashboardService.getRegistrationStats(eventId);
    return createSuccessResponse('OK', result);
  }
}
