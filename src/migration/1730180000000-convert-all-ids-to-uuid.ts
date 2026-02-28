import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Converts all primary keys and foreign keys from integer (SERIAL) to UUID.
 * Run this migration after add_event_table. Ensures uuid-ossp or pgcrypto is available.
 */
export class ConvertAllIdsToUuid1730180000000 implements MigrationInterface {
  name = 'ConvertAllIdsToUuid1730180000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    // 1. ROLES: add id_new (uuid), backfill, then swap
    await queryRunner.query(
      `ALTER TABLE "roles" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(`UPDATE "roles" SET "id_new" = gen_random_uuid()`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_a2cecd1a3531c0b041e29ba46e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "role_id_new" uuid`,
    );
    await queryRunner.query(`
      UPDATE "users" u SET "role_id_new" = r."id_new"
      FROM "roles" r WHERE r."id" = u."role_id"
    `);

    // 2. USERS: add id_new (uuid), backfill
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(`UPDATE "users" SET "id_new" = gen_random_uuid()`);
    await queryRunner.query(
      `ALTER TABLE "logs" DROP CONSTRAINT IF EXISTS "FK_70c2c3d40d9f661ac502de51349"`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" ADD COLUMN "user_id_new" uuid`,
    );
    await queryRunner.query(`
      UPDATE "logs" l SET "user_id_new" = u."id_new"
      FROM "users" u WHERE u."id" = l."user_id"
    `);

    // 3. EVENTS: add id_new (uuid), backfill
    await queryRunner.query(
      `ALTER TABLE "events" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `UPDATE "events" SET "id_new" = gen_random_uuid()`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT IF EXISTS "FK_f81a9c9dcf8e57514363383fcad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD COLUMN "event_id_new" uuid`,
    );
    await queryRunner.query(`
      UPDATE "event_category" ec SET "event_id_new" = e."id_new"
      FROM "events" e WHERE e."id" = ec."event_id"
    `);

    // 4. EVENT_CATEGORY: add id_new (uuid), backfill
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `UPDATE "event_category" SET "id_new" = gen_random_uuid()`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT IF EXISTS "FK_0494b42a1a5a1adfadd8036e981"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT IF EXISTS "FK_b646066151a0ecd8637efcab028"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD COLUMN "event_category_id_new" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD COLUMN "event_category_id_new" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD COLUMN "event_category_id_new" uuid`,
    );
    await queryRunner.query(`
      UPDATE "registration_event" re SET "event_category_id_new" = ec."id_new"
      FROM "event_category" ec WHERE ec."id" = re."event_category_id"
    `);
    await queryRunner.query(`
      UPDATE "participant" p SET "event_category_id_new" = ec."id_new"
      FROM "event_category" ec WHERE ec."id" = p."event_category_id"
    `);
    await queryRunner.query(`
      UPDATE "history_registration" hr SET "event_category_id_new" = ec."id_new"
      FROM "event_category" ec WHERE ec."id" = hr."event_category_id"
    `);

    // 5. REGISTRATION_EVENT & PARTICIPANT: add id_new
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `UPDATE "registration_event" SET "id_new" = gen_random_uuid()`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `UPDATE "participant" SET "id_new" = gen_random_uuid()`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD COLUMN "id_new" uuid DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `UPDATE "history_registration" SET "id_new" = gen_random_uuid()`,
    );

    // 6. Drop old PKs and columns, rename new columns

    // roles
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "PK_c1433d71a4838793a49dcad46ab"`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "roles" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id")`,
    );

    // users
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role_id"`);
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "role_id_new" TO "role_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // logs
    await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "user_id"`);
    await queryRunner.query(
      `ALTER TABLE "logs" RENAME COLUMN "user_id_new" TO "user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" ADD CONSTRAINT "FK_70c2c3d40d9f661ac502de51349" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );

    // events
    await queryRunner.query(
      `ALTER TABLE "events" DROP CONSTRAINT "PK_40731c7151fe4be3116e45ddf73"`,
    );
    await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "events" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "events" ADD CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id")`,
    );

    // event_category
    await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "event_id"`);
    await queryRunner.query(
      `ALTER TABLE "event_category" RENAME COLUMN "event_id_new" TO "event_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT "PK_697909a55bde1b28a90560f3ae2"`,
    );
    await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "event_category" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "PK_697909a55bde1b28a90560f3ae2" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "FK_f81a9c9dcf8e57514363383fcad" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // registration_event
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" RENAME COLUMN "event_category_id_new" TO "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT "PK_e273290b4292fe15ea3b0d03511"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "PK_e273290b4292fe15ea3b0d03511" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "FK_0494b42a1a5a1adfadd8036e981" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // participant
    await queryRunner.query(
      `ALTER TABLE "participant" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" RENAME COLUMN "event_category_id_new" TO "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT "PK_64da4237f502041781ca15d4c41"`,
    );
    await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "participant" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "PK_64da4237f502041781ca15d4c41" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "FK_b646066151a0ecd8637efcab028" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // history_registration
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" RENAME COLUMN "event_category_id_new" TO "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" RENAME COLUMN "id_new" TO "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a" PRIMARY KEY ("id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverting would require converting UUID back to serial and is not implemented.
    // Restore from backup or run previous migrations on a fresh DB if needed.
    throw new Error('Down migration not supported for ConvertAllIdsToUuid');
  }
}
