import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeTypeStatus1772299359630 implements MigrationInterface {
    name = 'ChangeTypeStatus1772299359630'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "status"`);
        await queryRunner.query(`CREATE TYPE "public"."registration_event_status_enum" AS ENUM('PENDING', 'REJECTED', 'PAID', 'EXPIRED')`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "status" "public"."registration_event_status_enum" DEFAULT 'PENDING'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."registration_event_status_enum"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "status" character varying(50)`);
    }

}
