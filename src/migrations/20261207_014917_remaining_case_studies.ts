import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";
import { editorialImports, type EditorialImport } from "../content/case-studies/editorial-import.ts";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind" DROP DEFAULT;
    ALTER TYPE "public"."enum_case_studies_sections_content_items_kind"
      RENAME TO "enum_case_studies_content_items_kind_previous";
    CREATE TYPE "public"."enum_case_studies_sections_content_items_kind"
      AS ENUM ('text', 'image', 'gallery', 'link', 'youtube');
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind"
      TYPE "public"."enum_case_studies_sections_content_items_kind"
      USING "kind"::text::"public"."enum_case_studies_sections_content_items_kind";
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind" SET DEFAULT 'image';
    DROP TYPE "public"."enum_case_studies_content_items_kind_previous";
    ALTER TABLE "case_studies_sections_content_items" ADD COLUMN "text" varchar;
  `);

  for (const study of Object.values(editorialImports)) {
    if (study) await seedStudy(db, study);
  }
}

async function seedStudy(db: MigrateUpArgs["db"], original: EditorialImport) {
  const mediaIds = new Map<string, number>();
  for (const [path, alt] of Object.entries(original.media)) {
    const filename = `${original.slug}-case-study-${path.split("/").at(-1)}`;
    const extension = path.split(".").at(-1)?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg",
      png: "image/png", svg: "image/svg+xml", webp: "image/webp",
    };
    const mime = mimeTypes[extension ?? ""];
    if (!mime) throw new Error(`Unsupported imported case study image: ${path}`);
    const { rows: [media] } = await db.execute<{ id: number }>(sql`
      INSERT INTO "media" ("source_path", "filename", "mime_type", "alt")
      VALUES (${path}, ${filename}, ${mime}, ${alt})
      ON CONFLICT ("filename") DO UPDATE SET "source_path" = EXCLUDED."source_path"
      WHERE "media"."source_path" = EXCLUDED."source_path"
      RETURNING "id"
    `);
    if (!media) throw new Error(`Could not register case study media: ${filename}`);
    mediaIds.set(path, media.id);
  }

  function mediaId(path: string) {
    const id = mediaIds.get(path);
    if (!id) throw new Error(`Missing case study media: ${path}`);
    return id;
  }

  const { rows: [study] } = await db.execute<{ id: number }>(sql`
    INSERT INTO "case_studies" ("slug", "title", "duration", "overview", "cover_id")
    VALUES (${original.slug}, ${original.title}, ${original.duration}, ${original.overview}, ${mediaId(original.cover)})
    RETURNING "id"
  `);
  for (const [index, detail] of original.details.entries()) {
    await db.execute(sql`
      INSERT INTO "case_studies_details" ("_order", "_parent_id", "id", "label", "body")
      VALUES (${index + 1}, ${study.id}, ${`${original.slug}-detail-${index + 1}`}, ${detail.label}, ${detail.body})
    `);
  }
  for (const [index, section] of original.sections.entries()) {
    const { label, heading, body } = section.fields;
    const groupId = `${section.id}-content`;
    await db.execute(sql`
      INSERT INTO "case_studies_sections" ("_order", "_parent_id", "id", "layout", "label", "heading", "body")
      VALUES (${index + 1}, ${study.id}, ${section.id}, 'editorial',
        ${label?.value ?? null}, ${heading?.value ?? null}, ${body?.value ?? null})
    `);
    await db.execute(sql`
      INSERT INTO "case_studies_sections_content" ("_order", "_parent_id", "id")
      VALUES (1, ${section.id}, ${groupId})
    `);
    for (const [itemIndex, item] of section.items.entries()) {
      await db.execute(sql`
        INSERT INTO "case_studies_sections_content_items" (
          "_order", "_parent_id", "id", "kind", "text", "image_id", "video_id"
        ) VALUES (
          ${itemIndex + 1}, ${groupId}, ${item.id}, ${item.kind},
          ${item.kind === "text" ? item.text : null}, ${item.kind === "image" ? mediaId(item.image) : null},
          ${item.kind === "youtube" ? item.videoId : null}
        )
      `);
      if (item.kind !== "gallery") continue;
      for (const [imageIndex, image] of item.gallery.entries()) {
        await db.execute(sql`
          INSERT INTO "case_studies_sections_content_items_gallery" ("_order", "_parent_id", "id", "image_id")
          VALUES (${imageIndex + 1}, ${item.id}, ${`${item.id}-image-${imageIndex + 1}`}, ${mediaId(image.image)})
        `);
      }
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  const slugs = Object.keys(editorialImports);
  await db.execute(sql`
    LOCK TABLE "case_studies", "case_studies_sections_content_items" IN ACCESS EXCLUSIVE MODE;
  `);
  const seedSlugs = sql.join(slugs.map((slug) => sql`${slug}`), sql`, `);
  const { rows } = await db.execute(sql`
    SELECT "id" FROM "case_studies"
    WHERE "slug" IN (${seedSlugs}) AND "updated_at" <> "created_at"
    LIMIT 1
  `);
  if (rows.length) throw new Error("Cannot roll back while an imported case study has saved edits.");

  await db.execute(sql`DELETE FROM "case_studies" WHERE "slug" IN (${seedSlugs})`);
  await db.execute(sql`
    DO $$
    BEGIN
      IF EXISTS (SELECT 1 FROM "case_studies_sections_content_items" WHERE "kind" = 'text') THEN
        RAISE EXCEPTION 'Cannot roll back while another case study uses text content items.';
      END IF;
    END $$;
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind" DROP DEFAULT;
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind" TYPE text;
    DROP TYPE "public"."enum_case_studies_sections_content_items_kind";
    CREATE TYPE "public"."enum_case_studies_sections_content_items_kind" AS ENUM ('image', 'gallery', 'link', 'youtube');
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind"
      TYPE "public"."enum_case_studies_sections_content_items_kind"
      USING "kind"::"public"."enum_case_studies_sections_content_items_kind";
    ALTER TABLE "case_studies_sections_content_items" ALTER COLUMN "kind" SET DEFAULT 'image';
    ALTER TABLE "case_studies_sections_content_items" DROP COLUMN "text";
  `);
}
