import { MigrationInterface, QueryRunner } from "typeorm";

export class TableFinancial1772509628280 implements MigrationInterface {
    name = 'TableFinancial1772509628280'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "financial" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "trx_code" character varying(20), "event_id" uuid NOT NULL, "event_name" character varying(255) NOT NULL, "event_category_id" uuid NOT NULL, "event_category_name" character varying(255) NOT NULL, "name_person" character varying(255) NOT NULL, "phone" character varying(50) NOT NULL, "paid_datetime" TIMESTAMP WITH TIME ZONE, "price" integer NOT NULL DEFAULT '0', "registration_event_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_9095bd42e3bb76c634d7561eb45" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "trx_code" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD CONSTRAINT "UQ_7f73dec87b6d771d108e6561ca8" UNIQUE ("trx_code")`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN IF EXISTS "name"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "name" character varying(100) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "bird_name"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "bird_name" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "address" character varying(256)`);
        await queryRunner.query(`ALTER TYPE "public"."registration_event_status_enum" RENAME TO "registration_event_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."registration_event_status_enum" AS ENUM('PENDING', 'REJECTED', 'PAID', 'EXPIRED')`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" TYPE "public"."registration_event_status_enum" USING "status"::"text"::"public"."registration_event_status_enum"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."registration_event_status_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."registration_event_status_enum_old" AS ENUM('PENDING', 'REJECTED', 'PAID', 'EXPIRED')`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" TYPE "public"."registration_event_status_enum_old" USING "status"::"text"::"public"."registration_event_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."registration_event_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."registration_event_status_enum_old" RENAME TO "registration_event_status_enum"`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "address" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "bird_name"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "bird_name" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "name" character varying(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP CONSTRAINT "UQ_7f73dec87b6d771d108e6561ca8"`);
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "trx_code"`);
        await queryRunner.query(`DROP TABLE "financial"`);
    }

}
