import {
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { FinancialService } from './financial.service';
import {
  createSuccessResponse,
  createErrorResponse,
} from '../../common/type/response';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser, CurrentUserType } from '../../security/user.decorator';
import { LogsService } from '../logs/logs.service';

@Controller('financial')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class FinancialController {
  constructor(
    private readonly financialService: FinancialService,
    private readonly logsService: LogsService,
  ) {}

  /**
   * GET /financial/find-all
   * List financial (tabular). Query: event_id, event_category_id (optional).
   */
  @Permissions('financial:read')
  @Get('find-all')
  async findAll(
    @Query('event_id') eventId: string | undefined,
    @Query('event_category_id') eventCategoryId: string | undefined,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data = await this.financialService.findAll(
        eventId,
        eventCategoryId,
      );
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('', data);
    } catch (err) {
      console.error('Financial find-all failed', err);
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Find all failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * GET /financial/find-all-event/:id
   * Financial untuk satu event, grouping by event_category. :id = event_id.
   */
  @Permissions('financial:read')
  @Get('find-all-event/:id')
  async findAllByEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data = await this.financialService.findAllByEvent(id);
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('', data);
    } catch (err) {
      console.error('Financial find-all-event failed', err);
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Find all by event failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * GET /financial/financial-by-event
   * Process: clear + sync PAID ke financial, return data tabular. Query: event_id (required).
   */
  @Permissions('financial:read')
  @Get('financial-by-event')
  async processDataByEvent(
    @Query('event_id') eventId: string | undefined,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      if (!eventId?.trim()) {
        res.status(HttpStatus.BAD_REQUEST);
        return createErrorResponse(
          'event_id is required',
          HttpStatus.BAD_REQUEST,
        );
      }
      const data = await this.financialService.processDataByEvent(eventId);
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('berhasil', data);
    } catch (err) {
      console.error('Financial process-data-by-event failed', err);
      await this.logsService.createLog({
        action: 'financial:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Process data failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * DELETE /financial/:id
   * Hapus registrasi event by id.
   */
  @Permissions('financial:delete')
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.financialService.remove(id);
      await this.logsService.createLog({
        action: 'financial:delete',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(result.message, result);
    } catch (err) {
      console.error('Financial delete failed', err);
      await this.logsService.createLog({
        action: 'financial:delete',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Financial record not found',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
