import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "case_studies_sections_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

  CREATE TABLE "case_studies_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

  LOCK TABLE "case_studies", "case_studies_assistant_features", "case_studies_mirror_features"
    IN ACCESS EXCLUSIVE MODE;

  INSERT INTO "case_studies_sections" ("_order", "_parent_id", "id", "label", "heading", "body", "image_id")
  SELECT 1, "id", "slug" || '-assistant', "assistant_label", "assistant_heading", "assistant_body", "assistant_image_id"
  FROM "case_studies"
  UNION ALL
  SELECT 2, "id", "slug" || '-mirror', NULL, "mirror_heading", "mirror_body", "mirror_image_id"
  FROM "case_studies";

  INSERT INTO "case_studies_sections_features" ("_order", "_parent_id", "id", "heading", "body", "image_id")
  SELECT f."_order", c."slug" || '-assistant', 'assistant-' || f."id", f."heading", f."body", f."image_id"
  FROM "case_studies_assistant_features" f JOIN "case_studies" c ON c."id" = f."_parent_id"
  UNION ALL
  SELECT f."_order", c."slug" || '-mirror', 'mirror-' || f."id", f."heading", f."body", f."image_id"
  FROM "case_studies_mirror_features" f JOIN "case_studies" c ON c."id" = f."_parent_id";

  ALTER TABLE "case_studies_assistant_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_mirror_features" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "case_studies_assistant_features" CASCADE;
  DROP TABLE "case_studies_mirror_features" CASCADE;
  ALTER TABLE "case_studies" DROP CONSTRAINT "case_studies_assistant_image_id_media_id_fk";

  ALTER TABLE "case_studies" DROP CONSTRAINT "case_studies_mirror_image_id_media_id_fk";

  DROP INDEX "case_studies_assistant_assistant_image_idx";
  DROP INDEX "case_studies_mirror_mirror_image_idx";
  ALTER TABLE "case_studies_sections_features" ADD CONSTRAINT "case_studies_sections_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_sections_features" ADD CONSTRAINT "case_studies_sections_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_sections" ADD CONSTRAINT "case_studies_sections_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_sections" ADD CONSTRAINT "case_studies_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_sections_features_order_idx" ON "case_studies_sections_features" USING btree ("_order");
  CREATE INDEX "case_studies_sections_features_parent_id_idx" ON "case_studies_sections_features" USING btree ("_parent_id");
  CREATE INDEX "case_studies_sections_features_image_idx" ON "case_studies_sections_features" USING btree ("image_id");
  CREATE INDEX "case_studies_sections_order_idx" ON "case_studies_sections" USING btree ("_order");
  CREATE INDEX "case_studies_sections_parent_id_idx" ON "case_studies_sections" USING btree ("_parent_id");
  CREATE INDEX "case_studies_sections_image_idx" ON "case_studies_sections" USING btree ("image_id");
  ALTER TABLE "case_studies" DROP COLUMN "assistant_label";
  ALTER TABLE "case_studies" DROP COLUMN "assistant_heading";
  ALTER TABLE "case_studies" DROP COLUMN "assistant_body";
  ALTER TABLE "case_studies" DROP COLUMN "assistant_image_id";
  ALTER TABLE "case_studies" DROP COLUMN "mirror_heading";
  ALTER TABLE "case_studies" DROP COLUMN "mirror_body";
  ALTER TABLE "case_studies" DROP COLUMN "mirror_image_id";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "case_studies_assistant_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

  CREATE TABLE "case_studies_mirror_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

  LOCK TABLE "case_studies", "case_studies_sections", "case_studies_sections_features"
    IN ACCESS EXCLUSIVE MODE;

  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1 FROM "case_studies" c
      WHERE (
        SELECT count(*) FROM "case_studies_sections" s WHERE s."_parent_id" = c."id"
      ) <> 2
      OR NOT EXISTS (
        SELECT 1 FROM "case_studies_sections" s
        WHERE s."_parent_id" = c."id" AND s."id" = c."slug" || '-assistant' AND s."_order" = 1
      )
      OR NOT EXISTS (
        SELECT 1 FROM "case_studies_sections" s
        WHERE s."_parent_id" = c."id" AND s."id" = c."slug" || '-mirror' AND s."_order" = 2
          AND COALESCE(s."label", '') = ''
      )
    ) THEN
      RAISE EXCEPTION 'Cannot roll back while a case study uses sections the previous layout cannot represent.';
    END IF;
  END $$;

  ALTER TABLE "case_studies"
    ADD COLUMN "assistant_label" varchar,
    ADD COLUMN "assistant_heading" varchar,
    ADD COLUMN "assistant_body" varchar,
    ADD COLUMN "assistant_image_id" integer,
    ADD COLUMN "mirror_heading" varchar,
    ADD COLUMN "mirror_body" varchar,
    ADD COLUMN "mirror_image_id" integer;

  UPDATE "case_studies" c
  SET "assistant_label" = COALESCE(a."label", ''), "assistant_heading" = a."heading",
      "assistant_body" = a."body", "assistant_image_id" = a."image_id",
      "mirror_heading" = m."heading", "mirror_body" = m."body", "mirror_image_id" = m."image_id"
  FROM "case_studies_sections" a, "case_studies_sections" m
  WHERE a."_parent_id" = c."id" AND a."id" = c."slug" || '-assistant'
    AND m."_parent_id" = c."id" AND m."id" = c."slug" || '-mirror';

  ALTER TABLE "case_studies"
    ALTER COLUMN "assistant_label" SET NOT NULL,
    ALTER COLUMN "assistant_heading" SET NOT NULL,
    ALTER COLUMN "assistant_body" SET NOT NULL,
    ALTER COLUMN "assistant_image_id" SET NOT NULL,
    ALTER COLUMN "mirror_heading" SET NOT NULL,
    ALTER COLUMN "mirror_body" SET NOT NULL,
    ALTER COLUMN "mirror_image_id" SET NOT NULL;

  INSERT INTO "case_studies_assistant_features" ("_order", "_parent_id", "id", "heading", "body", "image_id")
  SELECT f."_order", c."id", f."id", f."heading", f."body", f."image_id"
  FROM "case_studies" c
  JOIN "case_studies_sections_features" f ON f."_parent_id" = c."slug" || '-assistant';

  INSERT INTO "case_studies_mirror_features" ("_order", "_parent_id", "id", "heading", "body", "image_id")
  SELECT f."_order", c."id", f."id", f."heading", f."body", f."image_id"
  FROM "case_studies" c
  JOIN "case_studies_sections_features" f ON f."_parent_id" = c."slug" || '-mirror';

  DROP TABLE "case_studies_sections_features";
  DROP TABLE "case_studies_sections";
  ALTER TABLE "case_studies_assistant_features" ADD CONSTRAINT "case_studies_assistant_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_assistant_features" ADD CONSTRAINT "case_studies_assistant_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_mirror_features" ADD CONSTRAINT "case_studies_mirror_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_mirror_features" ADD CONSTRAINT "case_studies_mirror_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_assistant_features_order_idx" ON "case_studies_assistant_features" USING btree ("_order");
  CREATE INDEX "case_studies_assistant_features_parent_id_idx" ON "case_studies_assistant_features" USING btree ("_parent_id");
  CREATE INDEX "case_studies_assistant_features_image_idx" ON "case_studies_assistant_features" USING btree ("image_id");
  CREATE INDEX "case_studies_mirror_features_order_idx" ON "case_studies_mirror_features" USING btree ("_order");
  CREATE INDEX "case_studies_mirror_features_parent_id_idx" ON "case_studies_mirror_features" USING btree ("_parent_id");
  CREATE INDEX "case_studies_mirror_features_image_idx" ON "case_studies_mirror_features" USING btree ("image_id");
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_assistant_image_id_media_id_fk" FOREIGN KEY ("assistant_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_mirror_image_id_media_id_fk" FOREIGN KEY ("mirror_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "case_studies_assistant_assistant_image_idx" ON "case_studies" USING btree ("assistant_image_id");
  CREATE INDEX "case_studies_mirror_mirror_image_idx" ON "case_studies" USING btree ("mirror_image_id");`)
}
