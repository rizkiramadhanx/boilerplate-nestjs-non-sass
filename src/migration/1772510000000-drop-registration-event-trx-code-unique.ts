import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropRegistrationEventTrxCodeUnique1772510000000
  implements MigrationInterface
{
  name = 'DropRegistrationEventTrxCodeUnique1772510000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT IF EXISTS "UQ_7f73dec87b6d771d108e6561ca8"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "UQ_7f73dec87b6d771d108e6561ca8" UNIQUE ("trx_code")`,
    );
  }
}
