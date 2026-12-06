import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_case_studies_sections_layout" AS ENUM('features', 'challenges');
  CREATE TABLE "case_studies_sections_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" varchar,
  	"image_id" integer
  );

  LOCK TABLE "case_studies", "case_studies_sections", "case_studies_problem_challenges"
    IN ACCESS EXCLUSIVE MODE;

  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "body" DROP NOT NULL;
  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "image_id" DROP NOT NULL;
  ALTER TABLE "case_studies_sections" ALTER COLUMN "image_id" DROP NOT NULL;
  ALTER TABLE "case_studies_sections" ADD COLUMN "layout" "enum_case_studies_sections_layout" DEFAULT 'features' NOT NULL;
  ALTER TABLE "case_studies_sections_challenges" ADD CONSTRAINT "case_studies_sections_challenges_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_sections_challenges" ADD CONSTRAINT "case_studies_sections_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_sections"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_sections_challenges_order_idx" ON "case_studies_sections_challenges" USING btree ("_order");
  CREATE INDEX "case_studies_sections_challenges_parent_id_idx" ON "case_studies_sections_challenges" USING btree ("_parent_id");
  CREATE INDEX "case_studies_sections_challenges_image_idx" ON "case_studies_sections_challenges" USING btree ("image_id");
  UPDATE "case_studies_sections" SET "_order" = "_order" + 1;

  INSERT INTO "case_studies_sections" ("_order", "_parent_id", "id", "layout", "label", "heading", "body")
  SELECT 1, "id", "slug" || '-problem', 'challenges', "problem_label", "problem_heading", "problem_body"
  FROM "case_studies";

  INSERT INTO "case_studies_sections_challenges" ("_order", "_parent_id", "id", "heading", "body", "image_id")
  SELECT p."_order", c."slug" || '-problem', p."id", p."heading", p."body", p."image_id"
  FROM "case_studies_problem_challenges" p JOIN "case_studies" c ON c."id" = p."_parent_id";

  DROP TABLE "case_studies_problem_challenges";
  ALTER TABLE "case_studies" DROP COLUMN "problem_label";
  ALTER TABLE "case_studies" DROP COLUMN "problem_heading";
  ALTER TABLE "case_studies" DROP COLUMN "problem_body";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "case_studies_problem_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

  LOCK TABLE "case_studies", "case_studies_sections", "case_studies_sections_challenges",
    "case_studies_sections_features" IN ACCESS EXCLUSIVE MODE;

  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1 FROM "case_studies" c
      WHERE NOT EXISTS (
        SELECT 1 FROM "case_studies_sections" s
        WHERE s."_parent_id" = c."id" AND s."id" = c."slug" || '-problem'
          AND s."_order" = 1 AND s."layout" = 'challenges' AND s."image_id" IS NULL
      )
    ) OR EXISTS (
      SELECT 1 FROM "case_studies_sections" s JOIN "case_studies" c ON c."id" = s."_parent_id"
      WHERE s."id" <> c."slug" || '-problem'
        AND (s."layout" <> 'features' OR s."image_id" IS NULL OR EXISTS (
          SELECT 1 FROM "case_studies_sections_challenges" ch WHERE ch."_parent_id" = s."id"
        ))
    ) OR EXISTS (
      SELECT 1 FROM "case_studies_sections_features" f JOIN "case_studies" c
        ON f."_parent_id" = c."slug" || '-problem'
    ) THEN
      RAISE EXCEPTION 'Cannot roll back while a case study uses content the previous layout cannot represent.';
    END IF;
  END $$;

  ALTER TABLE "case_studies"
    ADD COLUMN "problem_label" varchar,
    ADD COLUMN "problem_heading" varchar,
    ADD COLUMN "problem_body" varchar;

  UPDATE "case_studies" c
  SET "problem_label" = COALESCE(s."label", ''), "problem_heading" = s."heading", "problem_body" = s."body"
  FROM "case_studies_sections" s WHERE s."id" = c."slug" || '-problem';

  ALTER TABLE "case_studies"
    ALTER COLUMN "problem_label" SET NOT NULL,
    ALTER COLUMN "problem_heading" SET NOT NULL,
    ALTER COLUMN "problem_body" SET NOT NULL;

  INSERT INTO "case_studies_problem_challenges" ("_order", "_parent_id", "id", "heading", "body", "image_id")
  SELECT ch."_order", c."id", ch."id", ch."heading", ch."body", ch."image_id"
  FROM "case_studies_sections_challenges" ch JOIN "case_studies" c ON ch."_parent_id" = c."slug" || '-problem';

  DROP TABLE "case_studies_sections_challenges";
  DELETE FROM "case_studies_sections" s USING "case_studies" c WHERE s."id" = c."slug" || '-problem';
  UPDATE "case_studies_sections" SET "_order" = "_order" - 1;

  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "body" SET NOT NULL;
  ALTER TABLE "case_studies_sections_features" ALTER COLUMN "image_id" SET NOT NULL;
  ALTER TABLE "case_studies_sections" ALTER COLUMN "image_id" SET NOT NULL;
  ALTER TABLE "case_studies_problem_challenges" ADD CONSTRAINT "case_studies_problem_challenges_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_problem_challenges" ADD CONSTRAINT "case_studies_problem_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_problem_challenges_order_idx" ON "case_studies_problem_challenges" USING btree ("_order");
  CREATE INDEX "case_studies_problem_challenges_parent_id_idx" ON "case_studies_problem_challenges" USING btree ("_parent_id");
  CREATE INDEX "case_studies_problem_challenges_image_idx" ON "case_studies_problem_challenges" USING btree ("image_id");
  ALTER TABLE "case_studies_sections" DROP COLUMN "layout";
  DROP TYPE "public"."enum_case_studies_sections_layout";`)
}
