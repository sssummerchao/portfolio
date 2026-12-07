import { sql, type MigrateUpArgs, type MigrateDownArgs } from "@payloadcms/db-postgres";
import feltspace from "../content/case-studies/feltspace-editorial.json" with { type: "json" };

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_case_studies_sections_content_items_kind" AS ENUM('image', 'gallery', 'link', 'youtube');
  ALTER TABLE "case_studies_sections" ALTER COLUMN "layout" DROP DEFAULT;
  ALTER TYPE "public"."enum_case_studies_sections_layout" RENAME TO "enum_case_studies_sections_layout_previous";
  CREATE TYPE "public"."enum_case_studies_sections_layout" AS ENUM ('features', 'challenges', 'editorial');
  ALTER TABLE "case_studies_sections" ALTER COLUMN "layout" TYPE "public"."enum_case_studies_sections_layout"
    USING "layout"::text::"public"."enum_case_studies_sections_layout";
  DROP TYPE "public"."enum_case_studies_sections_layout_previous";
  CREATE TABLE "case_studies_sections_content_items_gallery" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "image_id" integer
  );

  CREATE TABLE "case_studies_sections_content_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "kind" "enum_case_studies_sections_content_items_kind" DEFAULT 'image',
    "image_id" integer,
    "label" varchar,
    "url" varchar,
    "video_id" varchar
  );

  CREATE TABLE "case_studies_sections_content" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "heading" varchar,
    "body" varchar
  );

  ALTER TABLE "case_studies_sections" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "case_studies_sections" ALTER COLUMN "body" DROP NOT NULL;
  ALTER TABLE "case_studies_sections_content_items_gallery" ADD CONSTRAINT "case_studies_sections_content_items_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_sections_content_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_sections_content_items_gallery" ADD CONSTRAINT "case_studies_sections_content_items_gallery_image_i_7eda4ac3_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_sections_content_items" ADD CONSTRAINT "case_studies_sections_content_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_sections_content_items" ADD CONSTRAINT "case_studies_sections_content_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_sections_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_sections_content" ADD CONSTRAINT "case_studies_sections_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_sections"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_sections_content_items_gallery_order_idx" ON "case_studies_sections_content_items_gallery" USING btree ("_order");
  CREATE INDEX "case_studies_sections_content_items_gallery_parent_id_idx" ON "case_studies_sections_content_items_gallery" USING btree ("_parent_id");
  CREATE INDEX "case_studies_sections_content_items_gallery_image_idx" ON "case_studies_sections_content_items_gallery" USING btree ("image_id");
  CREATE INDEX "case_studies_sections_content_items_order_idx" ON "case_studies_sections_content_items" USING btree ("_order");
  CREATE INDEX "case_studies_sections_content_items_parent_id_idx" ON "case_studies_sections_content_items" USING btree ("_parent_id");
  CREATE INDEX "case_studies_sections_content_items_image_idx" ON "case_studies_sections_content_items" USING btree ("image_id");
  CREATE INDEX "case_studies_sections_content_order_idx" ON "case_studies_sections_content" USING btree ("_order");
  CREATE INDEX "case_studies_sections_content_parent_id_idx" ON "case_studies_sections_content" USING btree ("_parent_id");`)

  const mediaIds = new Map<string, number>();
  for (const [path, image] of Object.entries(feltspace.images)) {
    const filename = `feltspace-case-study-${path.split("/").at(-1)}`;
    const ext = path.split(".").at(-1)?.toLowerCase();
    const mime = ext === "gif" ? "image/gif" : ext === "png" ? "image/png" : "image/jpeg";
    const { rows: [media] } = await db.execute<{ id: number }>(sql`
      INSERT INTO "media" ("source_path", "filename", "mime_type", "alt")
      VALUES (${path}, ${filename}, ${mime}, ${"alt" in image ? image.alt : null})
      ON CONFLICT ("filename") DO UPDATE SET "source_path" = EXCLUDED."source_path"
      WHERE "media"."source_path" = EXCLUDED."source_path"
      RETURNING "id"
    `);
    if (!media) throw new Error(`Could not register FeltSpace media: ${filename}`);
    mediaIds.set(path, media.id);
  }

  const { rows: [study] } = await db.execute<{ id: number }>(sql`
    INSERT INTO "case_studies" ("slug", "title", "duration", "overview", "cover_id")
    VALUES (${feltspace.slug}, ${feltspace.title}, ${feltspace.duration}, ${feltspace.overview},
      ${mediaIds.get(feltspace.cover)})
    RETURNING "id"
  `);

  for (const [index, detail] of feltspace.details.entries()) {
    await db.execute(sql`
      INSERT INTO "case_studies_details" ("_order", "_parent_id", "id", "label", "body")
      VALUES (${index + 1}, ${study.id}, ${`feltspace-detail-${index + 1}`}, ${detail.label}, ${detail.body})
    `);
  }

  for (const [sectionIndex, section] of feltspace.sections.entries()) {
    await db.execute(sql`
      INSERT INTO "case_studies_sections" ("_order", "_parent_id", "id", "layout", "label", "heading", "body")
      VALUES (${sectionIndex + 1}, ${study.id}, ${section.id}, 'editorial', ${section.label}, ${section.heading}, ${section.body})
    `);
    for (const [groupIndex, group] of section.content.entries()) {
      await db.execute(sql`
        INSERT INTO "case_studies_sections_content" ("_order", "_parent_id", "id", "heading", "body")
        VALUES (${groupIndex + 1}, ${section.id}, ${group.id}, ${group.heading}, ${group.body})
      `);
      for (const [itemIndex, item] of group.items.entries()) {
        const image = "image" in item && item.image ? mediaIds.get(item.image) : null;
        await db.execute(sql`
          INSERT INTO "case_studies_sections_content_items" (
            "_order", "_parent_id", "id", "kind", "image_id", "label", "url", "video_id"
          ) VALUES (
            ${itemIndex + 1}, ${group.id}, ${item.id}, ${item.kind}, ${image},
            ${"label" in item ? item.label : null}, ${"url" in item ? item.url : null},
            ${"videoId" in item ? item.videoId : null}
          )
        `);
        for (const [imageIndex, entry] of ("gallery" in item ? item.gallery ?? [] : []).entries()) {
          await db.execute(sql`
            INSERT INTO "case_studies_sections_content_items_gallery" ("_order", "_parent_id", "id", "image_id")
            VALUES (${imageIndex + 1}, ${item.id}, ${`${item.id}-image-${imageIndex + 1}`}, ${mediaIds.get(entry.image)})
          `);
        }
      }
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  LOCK TABLE "case_studies", "case_studies_sections" IN ACCESS EXCLUSIVE MODE;
  DO $$
  BEGIN
    IF EXISTS (
      SELECT 1 FROM "case_studies" WHERE "slug" = 'feltspace' AND "updated_at" <> "created_at"
    ) OR EXISTS (
      SELECT 1 FROM "case_studies_sections" s JOIN "case_studies" c ON c."id" = s."_parent_id"
      WHERE s."layout" = 'editorial' AND c."slug" <> 'feltspace'
    ) THEN
      RAISE EXCEPTION 'Cannot roll back while a case study contains saved editorial content.';
    END IF;
  END $$;

  DELETE FROM "case_studies" WHERE "slug" = 'feltspace';
   ALTER TABLE "case_studies_sections_content_items_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_sections_content_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_sections_content" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "case_studies_sections_content_items_gallery" CASCADE;
  DROP TABLE "case_studies_sections_content_items" CASCADE;
  DROP TABLE "case_studies_sections_content" CASCADE;
  ALTER TABLE "case_studies_sections" ALTER COLUMN "layout" SET DATA TYPE text;
  DROP TYPE "public"."enum_case_studies_sections_layout";
  CREATE TYPE "public"."enum_case_studies_sections_layout" AS ENUM('features', 'challenges');
  ALTER TABLE "case_studies_sections" ALTER COLUMN "layout" SET DATA TYPE "public"."enum_case_studies_sections_layout" USING "layout"::"public"."enum_case_studies_sections_layout";
  ALTER TABLE "case_studies_sections" ALTER COLUMN "layout" SET DEFAULT 'features';
  ALTER TABLE "case_studies_sections" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "case_studies_sections" ALTER COLUMN "body" SET NOT NULL;
  DROP TYPE "public"."enum_case_studies_sections_content_items_kind";`)
}
