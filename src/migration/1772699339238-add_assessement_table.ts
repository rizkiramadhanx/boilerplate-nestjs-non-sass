import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAssessementTable1772699339238 implements MigrationInterface {
    name = 'AddAssessementTable1772699339238'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "assessment" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "event_category_id" uuid NOT NULL, "name" character varying(255), "value" json, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c511a7dc128256876b6b1719401" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "participant" ADD "ranking" integer`);
        await queryRunner.query(`ALTER TABLE "participant" ALTER COLUMN "name" DROP DEFAULT`);
        await queryRunner.query(`ALTER TYPE "public"."registration_event_status_enum" RENAME TO "registration_event_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."registration_event_status_enum" AS ENUM('PENDING', 'REJECTED', 'PAID', 'EXPIRED')`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" TYPE "public"."registration_event_status_enum" USING "status"::"text"::"public"."registration_event_status_enum"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."registration_event_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "assessment" ADD CONSTRAINT "FK_27eef5c5a46886e7b2d42f069da" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "assessment" DROP CONSTRAINT "FK_27eef5c5a46886e7b2d42f069da"`);
        await queryRunner.query(`CREATE TYPE "public"."registration_event_status_enum_old" AS ENUM('PENDING', 'REJECTED', 'PAID', 'EXPIRED')`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" TYPE "public"."registration_event_status_enum_old" USING "status"::"text"::"public"."registration_event_status_enum_old"`);
        await queryRunner.query(`ALTER TABLE "registration_event" ALTER COLUMN "status" SET DEFAULT 'PENDING'`);
        await queryRunner.query(`DROP TYPE "public"."registration_event_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."registration_event_status_enum_old" RENAME TO "registration_event_status_enum"`);
        await queryRunner.query(`ALTER TABLE "participant" ALTER COLUMN "name" SET DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "ranking"`);
        await queryRunner.query(`DROP TABLE "assessment"`);
    }

}
