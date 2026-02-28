import { MigrationInterface, QueryRunner } from 'typeorm';

export class EditToUuid1772253179241 implements MigrationInterface {
  name = 'EditToUuid1772253179241';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1"`,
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
      `ALTER TABLE "logs" DROP CONSTRAINT "FK_70c2c3d40d9f661ac502de51349"`,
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
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role_id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "role_id" uuid`);
    await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "logs" ADD "user_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT "FK_b646066151a0ecd8637efcab028"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT "PK_64da4237f502041781ca15d4c41"`,
    );
    await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "participant" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "PK_64da4237f502041781ca15d4c41" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD "event_category_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT "FK_0494b42a1a5a1adfadd8036e981"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT "PK_e273290b4292fe15ea3b0d03511"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "PK_e273290b4292fe15ea3b0d03511" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD "event_category_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT "FK_f81a9c9dcf8e57514363383fcad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT "PK_697909a55bde1b28a90560f3ae2"`,
    );
    await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "PK_697909a55bde1b28a90560f3ae2" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP COLUMN "event_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD "event_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "events" DROP CONSTRAINT "PK_40731c7151fe4be3116e45ddf73"`,
    );
    await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "events" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "events" ADD CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD "event_category_id" uuid NOT NULL`,
    );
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
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD "event_category_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "history_registration" ADD CONSTRAINT "PK_5c318f42cb3cc047babe0cf485a" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "events" DROP CONSTRAINT "PK_40731c7151fe4be3116e45ddf73"`,
    );
    await queryRunner.query(`ALTER TABLE "events" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "events" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "events" ADD CONSTRAINT "PK_40731c7151fe4be3116e45ddf73" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP COLUMN "event_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD "event_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" DROP CONSTRAINT "PK_697909a55bde1b28a90560f3ae2"`,
    );
    await queryRunner.query(`ALTER TABLE "event_category" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "PK_697909a55bde1b28a90560f3ae2" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "event_category" ADD CONSTRAINT "FK_f81a9c9dcf8e57514363383fcad" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD "event_category_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP CONSTRAINT "PK_e273290b4292fe15ea3b0d03511"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" DROP COLUMN "id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "PK_e273290b4292fe15ea3b0d03511" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "registration_event" ADD CONSTRAINT "FK_0494b42a1a5a1adfadd8036e981" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP COLUMN "event_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD "event_category_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" DROP CONSTRAINT "PK_64da4237f502041781ca15d4c41"`,
    );
    await queryRunner.query(`ALTER TABLE "participant" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "participant" ADD "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "PK_64da4237f502041781ca15d4c41" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "participant" ADD CONSTRAINT "FK_b646066151a0ecd8637efcab028" FOREIGN KEY ("event_category_id") REFERENCES "event_category"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "logs" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "logs" ADD "user_id" integer`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role_id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "role_id" integer`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "users" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "logs" ADD CONSTRAINT "FK_70c2c3d40d9f661ac502de51349" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "roles" DROP CONSTRAINT "PK_c1433d71a4838793a49dcad46ab"`,
    );
    await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "roles" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "roles" ADD CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_a2cecd1a3531c0b041e29ba46e1" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
