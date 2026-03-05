import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddParticipantScore1772750000000 implements MigrationInterface {
  name = 'AddParticipantScore1772750000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "participant" ADD "score" integer`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "score"`);
  }
}
