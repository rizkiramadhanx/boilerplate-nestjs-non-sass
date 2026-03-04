import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { RegistrationEventsService } from './registration-events.service';
import { CreateRegistrationEventDto } from './dto/create-registration-event.dto';
import { UpdateRegistrationEventDto } from './dto/update-registration-event.dto';
import { UpdateStatusByTrxCodeDto } from './dto/update-status-by-trx-code.dto';
import { ReregisterDto } from './dto/reregister.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  createSuccessResponse,
  createErrorResponse,
} from '../../common/type/response';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser, CurrentUserType } from '../../security/user.decorator';
import { LogsService } from '../logs/logs.service';

@Controller('registration-event')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RegistrationEventsController {
  constructor(
    private readonly registrationEventsService: RegistrationEventsService,
    private readonly logsService: LogsService,
  ) {}

  @Permissions('registration_event:create')
  @Post()
  async create(
    @Body() dto: CreateRegistrationEventDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const registration = await this.registrationEventsService.create(dto);
      await this.logsService.createLog({
        action: 'registration_event:create',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.CREATED,
      });
      res.status(HttpStatus.CREATED);
      return createSuccessResponse(
        'Registration event created successfully',
        registration,
      );
    } catch (err) {
      console.error('Failed create registration event', err);
      await this.logsService.createLog({
        action: 'registration_event:create',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.CONFLICT,
      });
      res.status(HttpStatus.CONFLICT);
      return createErrorResponse(
        'Failed to create registration event',
        HttpStatus.CONFLICT,
      );
    }
  }

  @Permissions('registration_event:read')
  @Get()
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('event_category_id') eventCategoryId: string | undefined,
    @Query('event_id') eventId: string | undefined,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.registrationEventsService.findAll(
        paginationDto,
        eventCategoryId,
        eventId,
      );
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get all registration events success',
        result.data,
        result.meta,
      );
    } catch (err) {
      console.error('Failed get registration events', err);
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Failed to get registration events',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Permissions('registration_event:read')
  @Get('trx/:trxCode')
  async findAllByTrxCode(
    @Param('trxCode') trxCode: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data =
        await this.registrationEventsService.findAllByTrxCode(trxCode);
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get registrations by trx_code success',
        data,
      );
    } catch (err) {
      console.error('Failed get registrations by trx_code', err);
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Failed to get registrations by trx_code',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Permissions('registration_event:read')
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const registration = await this.registrationEventsService.findOne(id);
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get registration event success',
        registration,
      );
    } catch (err) {
      console.error('Failed get registration event by id', err);
      await this.logsService.createLog({
        action: 'registration_event:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Registration event not found',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Permissions('registration_event:update')
  @Post(':id/reregister')
  async reregister(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReregisterDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const registration = await this.registrationEventsService.reregister(
        id,
        dto,
      );
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Reregister success', registration);
    } catch (err) {
      console.error('Failed reregister', err);
      const status =
        err instanceof BadRequestException
          ? HttpStatus.BAD_REQUEST
          : HttpStatus.NOT_FOUND;
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: status,
      });
      res.status(status);
      return createErrorResponse(
        err?.message ?? 'Failed to reregister',
        status,
      );
    }
  }

  @Permissions('registration_event:update')
  @Patch('trx/:trxCode')
  async updateStatusByTrxCode(
    @Param('trxCode') trxCode: string,
    @Body() dto: UpdateStatusByTrxCodeDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data = await this.registrationEventsService.updateStatusByTrxCode(
        trxCode,
        dto.status,
      );
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Status updated successfully', {
        registrations: data,
      });
    } catch (err) {
      console.error('Failed update status by trx_code', err);
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          err?.status === 404 ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST,
      });
      res.status(
        err?.status === 404 ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST,
      );
      return createErrorResponse(
        err?.message ?? 'Failed to update status by trx_code',
        err?.status === 404 ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Permissions('registration_event:update')
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRegistrationEventDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const registration = await this.registrationEventsService.update(id, dto);
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Registration event updated successfully',
        registration,
      );
    } catch (err) {
      console.error('Failed update registration event', err);
      await this.logsService.createLog({
        action: 'registration_event:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to update registration event',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Permissions('registration_event:delete')
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.registrationEventsService.remove(id);
      await this.logsService.createLog({
        action: 'registration_event:delete',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Registration event deleted successfully',
        result,
      );
    } catch (err) {
      console.error('Failed delete registration event', err);
      await this.logsService.createLog({
        action: 'registration_event:delete',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to delete registration event',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
