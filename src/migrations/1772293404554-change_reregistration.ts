import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeReregistration1772293404554 implements MigrationInterface {
    name = 'ChangeReregistration1772293404554'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "time_reregistration"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "time_reregistration" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "registration_event" DROP COLUMN "time_reregistration"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ADD "time_reregistration" TIME`);
    }

}
