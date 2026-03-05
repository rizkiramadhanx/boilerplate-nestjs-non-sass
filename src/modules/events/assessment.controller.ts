import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { AssessmentService } from './assessment.service';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import {
  createSuccessResponse,
  createErrorResponse,
} from '../../common/type/response';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CurrentUser, CurrentUserType } from '../../security/user.decorator';
import { LogsService } from '../logs/logs.service';

@Controller('event-category/:eventCategoryId/assessment')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AssessmentController {
  constructor(
    private readonly assessmentService: AssessmentService,
    private readonly logsService: LogsService,
  ) {}

  @Permissions('assessment:read')
  @Get()
  async findAllByEventCategory(
    @Param('eventCategoryId', ParseUUIDPipe) eventCategoryId: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data =
        await this.assessmentService.findByEventCategory(eventCategoryId);
      await this.logsService.createLog({
        action: 'assessment:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get assessments by event category success',
        data,
      );
    } catch (err) {
      console.error('Failed get assessments by event category', err);
      await this.logsService.createLog({
        action: 'assessment:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          (err as { statusCode?: number })?.statusCode ??
          HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(
        (err as { statusCode?: number })?.statusCode ??
          HttpStatus.INTERNAL_SERVER_ERROR,
      );
      return createErrorResponse(
        err instanceof Error ? err.message : 'Failed to get assessments',
        (err as { statusCode?: number })?.statusCode ??
          HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /** Process button: calculate contest ranking from assessment data */
  @Permissions('assessment:process')
  @Post('process')
  async processRanking(
    @Param('eventCategoryId', ParseUUIDPipe) eventCategoryId: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const ranking =
        await this.assessmentService.processRanking(eventCategoryId);
      await this.logsService.createLog({
        action: 'assessment:process',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Ranking processed successfully', ranking);
    } catch (err) {
      console.error('Failed process ranking', err);
      await this.logsService.createLog({
        action: 'assessment:process',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          (err as { statusCode?: number })?.statusCode ??
          HttpStatus.INTERNAL_SERVER_ERROR,
      });
      const code =
        (err as { statusCode?: number })?.statusCode ??
        HttpStatus.INTERNAL_SERVER_ERROR;
      res.status(code);
      return createErrorResponse(
        err instanceof Error ? err.message : 'Failed to process ranking',
        code,
      );
    }
  }

  @Permissions('assessment:create')
  @Post()
  async create(
    @Param('eventCategoryId', ParseUUIDPipe) eventCategoryId: string,
    @Body() dto: CreateAssessmentDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const payload = { ...dto, event_category_id: eventCategoryId };
      const data = await this.assessmentService.create(payload);
      await this.logsService.createLog({
        action: 'assessment:create',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.CREATED,
      });
      res.status(HttpStatus.CREATED);
      return createSuccessResponse('Assessment created successfully', data);
    } catch (err) {
      console.error('Failed create assessment', err);
      await this.logsService.createLog({
        action: 'assessment:create',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          (err as { statusCode?: number })?.statusCode ?? HttpStatus.CONFLICT,
      });
      const code =
        (err as { statusCode?: number })?.statusCode ?? HttpStatus.CONFLICT;
      res.status(code);
      return createErrorResponse(
        err instanceof Error ? err.message : 'Failed to create assessment',
        code,
      );
    }
  }

  @Permissions('assessment:update')
  @Patch(':id')
  async update(
    @Param('eventCategoryId', ParseUUIDPipe) _eventCategoryId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAssessmentDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const data = await this.assessmentService.update(id, dto);
      await this.logsService.createLog({
        action: 'assessment:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Assessment updated successfully', data);
    } catch (err) {
      console.error('Failed update assessment', err);
      await this.logsService.createLog({
        action: 'assessment:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          (err as { statusCode?: number })?.statusCode ?? HttpStatus.NOT_FOUND,
      });
      const code =
        (err as { statusCode?: number })?.statusCode ?? HttpStatus.NOT_FOUND;
      res.status(code);
      return createErrorResponse(
        err instanceof Error ? err.message : 'Failed to update assessment',
        code,
      );
    }
  }

  @Permissions('assessment:delete')
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.assessmentService.remove(id);
      await this.logsService.createLog({
        action: 'assessment:delete',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Assessment deleted successfully', result);
    } catch (err) {
      console.error('Failed delete assessment', err);
      await this.logsService.createLog({
        action: 'assessment:delete',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode:
          (err as { statusCode?: number })?.statusCode ?? HttpStatus.NOT_FOUND,
      });
      const code =
        (err as { statusCode?: number })?.statusCode ?? HttpStatus.NOT_FOUND;
      res.status(code);
      return createErrorResponse(
        err instanceof Error ? err.message : 'Failed to delete assessment',
        code,
      );
    }
  }
}
