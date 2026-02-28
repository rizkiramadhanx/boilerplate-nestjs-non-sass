import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeToUtc1772293876320 implements MigrationInterface {
    name = 'ChangeToUtc1772293876320'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "timestamp"`);
        await queryRunner.query(`ALTER TABLE "logs" ADD "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "expired_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "expired_at" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "time_reregistration"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "time_reregistration" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "event_category" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "event_category" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(
          `ALTER TABLE "events" ALTER COLUMN "date" TYPE TIMESTAMP WITH TIME ZONE USING ("date"::timestamp AT TIME ZONE 'UTC')`,
        );
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "events" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "events" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "history_registration" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "history_registration" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "history_registration" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "history_registration" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "history_registration" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "history_registration" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "history_registration" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "history_registration" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "events" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "events" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(
          `ALTER TABLE "events" ALTER COLUMN "date" TYPE date USING ("date" AT TIME ZONE 'UTC')::date`,
        );
        await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "event_category" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "event_category" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "time_reregistration"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "time_reregistration" TIME`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "expired_at"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "expired_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "timestamp"`);
        await queryRunner.query(`ALTER TABLE "logs" ADD "timestamp" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
    }

}
