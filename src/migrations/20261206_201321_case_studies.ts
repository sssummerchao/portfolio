import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";
import qlo from "../content/case-studies/qlo.json" with { type: "json" };

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "case_studies_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"body" varchar NOT NULL
  );

  CREATE TABLE "case_studies_problem_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );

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

  CREATE TABLE "case_studies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"duration" varchar NOT NULL,
  	"overview" varchar NOT NULL,
  	"cover_id" integer NOT NULL,
  	"problem_label" varchar NOT NULL,
  	"problem_heading" varchar NOT NULL,
  	"problem_body" varchar NOT NULL,
  	"assistant_label" varchar NOT NULL,
  	"assistant_heading" varchar NOT NULL,
  	"assistant_body" varchar NOT NULL,
  	"assistant_image_id" integer NOT NULL,
  	"mirror_heading" varchar NOT NULL,
  	"mirror_body" varchar NOT NULL,
  	"mirror_image_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "case_studies_details" ADD CONSTRAINT "case_studies_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_problem_challenges" ADD CONSTRAINT "case_studies_problem_challenges_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_problem_challenges" ADD CONSTRAINT "case_studies_problem_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_assistant_features" ADD CONSTRAINT "case_studies_assistant_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_assistant_features" ADD CONSTRAINT "case_studies_assistant_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_mirror_features" ADD CONSTRAINT "case_studies_mirror_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_mirror_features" ADD CONSTRAINT "case_studies_mirror_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_assistant_image_id_media_id_fk" FOREIGN KEY ("assistant_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_mirror_image_id_media_id_fk" FOREIGN KEY ("mirror_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "case_studies_details_order_idx" ON "case_studies_details" USING btree ("_order");
  CREATE INDEX "case_studies_details_parent_id_idx" ON "case_studies_details" USING btree ("_parent_id");
  CREATE INDEX "case_studies_problem_challenges_order_idx" ON "case_studies_problem_challenges" USING btree ("_order");
  CREATE INDEX "case_studies_problem_challenges_parent_id_idx" ON "case_studies_problem_challenges" USING btree ("_parent_id");
  CREATE INDEX "case_studies_problem_challenges_image_idx" ON "case_studies_problem_challenges" USING btree ("image_id");
  CREATE INDEX "case_studies_assistant_features_order_idx" ON "case_studies_assistant_features" USING btree ("_order");
  CREATE INDEX "case_studies_assistant_features_parent_id_idx" ON "case_studies_assistant_features" USING btree ("_parent_id");
  CREATE INDEX "case_studies_assistant_features_image_idx" ON "case_studies_assistant_features" USING btree ("image_id");
  CREATE INDEX "case_studies_mirror_features_order_idx" ON "case_studies_mirror_features" USING btree ("_order");
  CREATE INDEX "case_studies_mirror_features_parent_id_idx" ON "case_studies_mirror_features" USING btree ("_parent_id");
  CREATE INDEX "case_studies_mirror_features_image_idx" ON "case_studies_mirror_features" USING btree ("image_id");
  CREATE UNIQUE INDEX "case_studies_slug_idx" ON "case_studies" USING btree ("slug");
  CREATE INDEX "case_studies_cover_idx" ON "case_studies" USING btree ("cover_id");
  CREATE INDEX "case_studies_assistant_assistant_image_idx" ON "case_studies" USING btree ("assistant_image_id");
  CREATE INDEX "case_studies_mirror_mirror_image_idx" ON "case_studies" USING btree ("mirror_image_id");
  CREATE INDEX "case_studies_updated_at_idx" ON "case_studies" USING btree ("updated_at");
  CREATE INDEX "case_studies_created_at_idx" ON "case_studies" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_case_studies_id_idx" ON "payload_locked_documents_rels" USING btree ("case_studies_id");`)

  async function seedImage(sourcePath: string) {
    const filename = `qlo-case-study-${sourcePath.split("/").at(-1)}`;
    const mimeType = sourcePath.endsWith(".gif")
      ? "image/gif"
      : sourcePath.endsWith(".png") ? "image/png" : "image/jpeg";

    const { rows } = await db.execute<{ id: number }>(sql`
      INSERT INTO "media" ("source_path", "filename", "mime_type")
      VALUES (${sourcePath}, ${filename}, ${mimeType})
      ON CONFLICT ("filename") DO UPDATE SET "source_path" = EXCLUDED."source_path"
      WHERE "media"."source_path" = EXCLUDED."source_path"
      RETURNING "id"
    `);
    if (!rows[0]) throw new Error(`Could not register Qlo media: ${filename}`);
    return rows[0].id;
  }

  // Seed the original schema directly so fresh installs can run this migration
  // before the current Payload collection's sections table exists.
  const cover = await seedImage(qlo.cover);
  const assistantImage = await seedImage(qlo.assistant.image);
  const mirrorImage = await seedImage(qlo.mirror.image);
  const { rows: [study] } = await db.execute<{ id: number }>(sql`
    INSERT INTO "case_studies" (
      "slug", "title", "duration", "overview", "cover_id",
      "problem_label", "problem_heading", "problem_body",
      "assistant_label", "assistant_heading", "assistant_body", "assistant_image_id",
      "mirror_heading", "mirror_body", "mirror_image_id"
    ) VALUES (
      ${qlo.slug}, ${qlo.title}, ${qlo.duration}, ${qlo.overview}, ${cover},
      ${qlo.problem.label}, ${qlo.problem.heading}, ${qlo.problem.body},
      ${qlo.assistant.label}, ${qlo.assistant.heading}, ${qlo.assistant.body}, ${assistantImage},
      ${qlo.mirror.heading}, ${qlo.mirror.body}, ${mirrorImage}
    )
    RETURNING "id"
  `);

  for (const [index, detail] of qlo.details.entries()) {
    const order = index + 1;
    await db.execute(sql`
      INSERT INTO "case_studies_details" ("_order", "_parent_id", "id", "label", "body")
      VALUES (${order}, ${study.id}, ${`qlo-detail-${order}`}, ${detail.label}, ${detail.body})
    `);
  }

  const imageRows = [
    { table: "case_studies_problem_challenges", items: qlo.problem.challenges },
    { table: "case_studies_assistant_features", items: qlo.assistant.features },
    { table: "case_studies_mirror_features", items: qlo.mirror.features },
  ];
  for (const { table, items } of imageRows) {
    for (const [index, item] of items.entries()) {
      const order = index + 1;
      const image = await seedImage(item.image);
      await db.execute(sql`
        INSERT INTO ${sql.identifier(table)} ("_order", "_parent_id", "id", "heading", "body", "image_id")
        VALUES (${order}, ${study.id}, ${`qlo-${table}-${order}`}, ${item.heading}, ${item.body}, ${image})
      `);
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "case_studies_details" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_problem_challenges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_assistant_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_mirror_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "case_studies_details" CASCADE;
  DROP TABLE "case_studies_problem_challenges" CASCADE;
  DROP TABLE "case_studies_assistant_features" CASCADE;
  DROP TABLE "case_studies_mirror_features" CASCADE;
  DROP TABLE "case_studies" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_case_studies_fk";

  DROP INDEX "payload_locked_documents_rels_case_studies_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "case_studies_id";`)
}
