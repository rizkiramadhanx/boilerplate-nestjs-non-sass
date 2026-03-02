import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ParticipantsService } from './participants.service';
import { UpdateParticipantDto } from './dto/update-participant.dto';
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

@Controller('participant')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ParticipantsController {
  constructor(
    private readonly participantsService: ParticipantsService,
    private readonly logsService: LogsService,
  ) {}

  @Permissions('participant:read')
  @Get()
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('event_category_id') eventCategoryId: string | undefined,
    @Query('event_id') eventId: string | undefined,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.participantsService.findAll(
        paginationDto,
        eventCategoryId,
        eventId,
      );
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get all participants success',
        result.data,
        result.meta,
      );
    } catch (err) {
      console.error('Failed get participants', err);
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Failed to get participants',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Permissions('participant:read')
  @Get('event/:id')
  async findAllByEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data = await this.participantsService.findAllByEvent(id);
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get participants by event success',
        data,
      );
    } catch (err) {
      console.error('Failed get participants by event', err);
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Failed to get participants by event',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Permissions('participant:read')
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const participant = await this.participantsService.findOne(id);
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Get participant success', participant);
    } catch (err) {
      console.error('Failed get participant by id', err);
      await this.logsService.createLog({
        action: 'participant:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Participant not found',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Permissions('participant:update')
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateParticipantDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const participant = await this.participantsService.update(id, dto);
      await this.logsService.createLog({
        action: 'participant:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Participant updated successfully',
        participant,
      );
    } catch (err) {
      console.error('Failed update participant', err);
      await this.logsService.createLog({
        action: 'participant:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to update participant',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Permissions('participant:delete')
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.participantsService.remove(id);
      await this.logsService.createLog({
        action: 'participant:delete',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Participant deleted successfully',
        result,
      );
    } catch (err) {
      console.error('Failed delete participant', err);
      await this.logsService.createLog({
        action: 'participant:delete',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to delete participant',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
