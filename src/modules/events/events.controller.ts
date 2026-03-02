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
  Query,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { EventsService } from './events.service';
import { EventsUploadService } from './events-upload.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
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

const eventFileFields = [
  { name: 'image_background', maxCount: 1 },
  { name: 'imageBackground', maxCount: 1 }, // alternatif camelCase
  { name: 'image-background', maxCount: 1 }, // alternatif kebab-case (banyak client kirim ini)
  { name: 'brochure', maxCount: 1 },
  { name: 'brochureFile', maxCount: 1 }, // alternatif
];

@Controller('event')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsUploadService: EventsUploadService,
    private readonly logsService: LogsService,
  ) {}

  /** Create event (multipart/form-data: fields + optional image_background, brochure files) */
  @Permissions('event:create')
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(eventFileFields, { storage: memoryStorage() }),
  )
  async create(
    @Body() dto: CreateEventDto,
    @UploadedFiles()
    files: {
      image_background?: Express.Multer.File[];
      imageBackground?: Express.Multer.File[];
      'image-background'?: Express.Multer.File[];
      brochure?: Express.Multer.File[];
      brochureFile?: Express.Multer.File[];
    },
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const createDto = { ...dto };
      const imageFile =
        files?.image_background?.[0] ??
        files?.imageBackground?.[0] ??
        files?.['image-background']?.[0];
      if (imageFile) {
        createDto.image_background =
          this.eventsUploadService.saveEventFile(imageFile);
      }
      const brochureFile = files?.brochure?.[0] ?? files?.brochureFile?.[0];
      if (brochureFile) {
        createDto.brochure =
          this.eventsUploadService.saveEventFile(brochureFile);
      }
      const event = await this.eventsService.create(createDto);
      await this.logsService.createLog({
        action: 'event:create',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.CREATED,
      });
      res.status(HttpStatus.CREATED);
      return createSuccessResponse('Event created successfully', event);
    } catch (err) {
      console.error('Failed create event', err);
      await this.logsService.createLog({
        action: 'event:create',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.CONFLICT,
      });
      res.status(HttpStatus.CONFLICT);
      return createErrorResponse('Failed to create event', HttpStatus.CONFLICT);
    }
  }

  @Permissions('event:read', 'option:event')
  @Get()
  async findAll(
    @Query() paginationDto: PaginationDto,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.eventsService.findAll(paginationDto);
      await this.logsService.createLog({
        action: 'event:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse(
        'Get all events success',
        result.data,
        result.meta,
      );
    } catch (err) {
      console.error('Failed get events', err);
      await this.logsService.createLog({
        action: 'event:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR);
      return createErrorResponse(
        'Failed to get events',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Permissions('event:read')
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const event = await this.eventsService.findOne(id);
      await this.logsService.createLog({
        action: 'event:read',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Get event success', event);
    } catch (err) {
      console.error('Failed get event by id', err);
      await this.logsService.createLog({
        action: 'event:read',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse('Event not found', HttpStatus.NOT_FOUND);
    }
  }

  /** Update event (multipart/form-data: fields + optional image_background, brochure files) */
  @Permissions('event:update')
  @Patch(':id')
  @UseInterceptors(
    FileFieldsInterceptor(eventFileFields, { storage: memoryStorage() }),
  )
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
    @UploadedFiles()
    files: {
      image_background?: Express.Multer.File[];
      imageBackground?: Express.Multer.File[];
      'image-background'?: Express.Multer.File[];
      brochure?: Express.Multer.File[];
      brochureFile?: Express.Multer.File[];
    },
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const updateDto = { ...dto };
      const imageFile =
        files?.image_background?.[0] ??
        files?.imageBackground?.[0] ??
        files?.['image-background']?.[0];
      if (imageFile) {
        updateDto.image_background =
          this.eventsUploadService.saveEventFile(imageFile);
      }
      const brochureFile = files?.brochure?.[0] ?? files?.brochureFile?.[0];
      if (brochureFile) {
        updateDto.brochure =
          this.eventsUploadService.saveEventFile(brochureFile);
      }
      const event = await this.eventsService.update(id, updateDto);
      await this.logsService.createLog({
        action: 'event:update',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Event updated successfully', event);
    } catch (err) {
      console.error('Failed update event', err);
      await this.logsService.createLog({
        action: 'event:update',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to update event',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Permissions('event:delete')
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() currentUser: CurrentUserType,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.eventsService.remove(id);
      await this.logsService.createLog({
        action: 'event:delete',
        userId: currentUser.id,
        status: 'SUCCESS',
        statusCode: HttpStatus.OK,
      });
      res.status(HttpStatus.OK);
      return createSuccessResponse('Event deleted successfully', result);
    } catch (err) {
      console.error('Failed delete event', err);
      await this.logsService.createLog({
        action: 'event:delete',
        userId: currentUser?.id,
        status: 'ERROR',
        statusCode: HttpStatus.NOT_FOUND,
      });
      res.status(HttpStatus.NOT_FOUND);
      return createErrorResponse(
        'Failed to delete event',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
