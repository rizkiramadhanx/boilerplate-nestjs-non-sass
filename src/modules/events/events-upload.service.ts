import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

const UPLOAD_DIR = 'uploads';
const EVENTS_SUBDIR = 'events';
const LOCAL_EVENTS_PREFIX = `/${UPLOAD_DIR}/${EVENTS_SUBDIR}/`;

@Injectable()
export class EventsUploadService {
  /**
   * Save uploaded file to disk and return public URL path (e.g. /uploads/events/uuid-filename.jpg)
   */
  saveEventFile(file: Express.Multer.File): string {
    const dir = join(process.cwd(), UPLOAD_DIR, EVENTS_SUBDIR);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    const ext = file.originalname?.match(/\.[^.]+$/)?.[0] || '';
    const filename = `${randomUUID()}${ext}`;
    const filepath = join(dir, filename);
    writeFileSync(filepath, file.buffer);

    return `/${UPLOAD_DIR}/${EVENTS_SUBDIR}/${filename}`;
  }

  /**
   * Hapus file dari disk jika path adalah file lokal uploads/events (bukan URL eksternal).
   */
  deleteEventFileIfLocal(path: string | null | undefined): void {
    if (
      !path ||
      typeof path !== 'string' ||
      !path.startsWith(LOCAL_EVENTS_PREFIX)
    ) {
      return;
    }
    const filepath = join(process.cwd(), path.replace(/^\//, ''));
    if (existsSync(filepath)) {
      unlinkSync(filepath);
    }
  }
}
