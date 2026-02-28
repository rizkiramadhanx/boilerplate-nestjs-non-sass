import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEventTable1772249289100 implements MigrationInterface {
  name = 'AddEventTable1772249289100';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "FK_ce2178b8f69703fca9668be71eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_197e73f7d367dbfdc71d7ca94c4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "categories" DROP CONSTRAINT "FK_48df4bab879ef6f3a7123cd2eac"`,
    );
    await queryRunner.query(
      `CREATE TABLE "participant" ("id" SERIAL NOT NULL, "event_category_id" integer NOT NULL, "name" character varying(255) NOT NULL, "bird_name" character varying(255), "address" character varying(500), "position" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_64da4237f502041781ca15d4c41" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "registration_event" ("id" SERIAL NOT NULL, "event_category_id" integer NOT NULL, "name" character varying(255) NOT NULL, "phone" character varying(50) NOT NULL, "expired_at" TIMESTAMP, "time_reregistration" TIME, "status" character varying(50), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_e273290b4292fe15ea3b0d03511" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "event_category" ("id" SERIAL NOT NULL, "event_id" integer NOT NULL, "name" character varying(255) NOT NULL, "price" integer NOT NULL DEFAULT '0', "max_participant" integer, "description" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_697909a55bde1b28a90560f3ae2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "events" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "date" date NOT NULL, "address" character varying(500) NOT NULL, "address_url" character varying(500), "image_background" character varying(500), "description" text, "brochure" character varying(500), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "history_registration" ("id" SERIAL NOT NULL, "event_category_id" integer NOT NULL, "event_name" character varying(255) NOT NULL, "event_category_name" character varying(255) NOT NULL, "price" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "is_admin"`);
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "modules"`);
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "outlet_id"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "picture"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "outlet_id"`);
    await queryRunner.query(`ALTER TABLE "categories" DROP COLUMN "outlet_id"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "actions" text DEFAULT ''`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "event_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "PK_c1433d71a4838793a49dcad46ab"`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "roles" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "name"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "name" character varying(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" DROP CONSTRAINT "FK_70c2c3d40d9f661ac502de51349"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "name" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role_id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "role_id" integer`);
    await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "logs" ADD "user_id" integer`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" ADD CONSTRAINT "FK_70c2c3d40d9f661ac502de51349" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "FK_b646066151a0ecd8637efcab028" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "FK_0494b42a1a5a1adfadd8036e981" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "FK_f81a9c9dcf8e57514363383fcad" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT "FK_f81a9c9dcf8e57514363383fcad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT "FK_0494b42a1a5a1adfadd8036e981"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT "FK_b646066151a0ecd8637efcab028"`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" DROP CONSTRAINT "FK_70c2c3d40d9f661ac502de51349"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`,
    );
    await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "logs" ADD "user_id" uuid`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role_id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "role_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "name" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" ADD CONSTRAINT "FK_70c2c3d40d9f661ac502de51349" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "name"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "name" character varying(100) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "PK_c1433d71a4838793a49dcad46ab"`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "event_id"`);
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "actions"`);
    await queryRunner.query(`ALTER TABLE "categories" ADD "outlet_id" uuid`);
    await queryRunner.query(`ALTER TABLE "users" ADD "outlet_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "picture" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "roles" ADD "outlet_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "modules" jsonb NOT NULL DEFAULT '[]'`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD "is_admin" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`DROP TABLE "history_registration"`);
    await queryRunner.query(`DROP TABLE "events"`);
    await queryRunner.query(`DROP TABLE "event_category"`);
    await queryRunner.query(`DROP TABLE "registration_event"`);
    await queryRunner.query(`DROP TABLE "participant"`);
    await queryRunner.query(
      `ALTER TABLE "categories" ADD CONSTRAINT "FK_48df4bab879ef6f3a7123cd2eac" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_197e73f7d367dbfdc71d7ca94c4" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "FK_ce2178b8f69703fca9668be71eb" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
