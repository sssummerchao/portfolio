import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"source_path" varchar,
  	"prefix" varchar DEFAULT 'portfolio',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric
  );

  ALTER TABLE "homepage_cards" ALTER COLUMN "image" DROP NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "homepage_cards" ADD COLUMN "media_id" integer;

  INSERT INTO "media" ("source_path", "filename", "mime_type", "filesize", "width", "height")
  VALUES
    ('/images/projects/backbone-plm.png', 'backbone-plm.png', 'image/png', 571781, 1536, 1536),
    ('/images/projects/bone-hunters-exhibition.gif', 'bone-hunters-exhibition.gif', 'image/gif', 4020918, 800, 444),
    ('/images/projects/bone-hunters-table.gif', 'bone-hunters-table.gif', 'image/gif', 3682395, 800, 444),
    ('/images/projects/community-threads-exhibition.gif', 'community-threads-exhibition.gif', 'image/gif', 3961162, 800, 450),
    ('/images/projects/community-threads-interface.gif', 'community-threads-interface.gif', 'image/gif', 3875749, 800, 449),
    ('/images/projects/community-threads-table.gif', 'community-threads-table.gif', 'image/gif', 3705870, 800, 450),
    ('/images/projects/cyclist-safety.gif', 'cyclist-safety.gif', 'image/gif', 3718755, 800, 799),
    ('/images/projects/dear-future.gif', 'dear-future.gif', 'image/gif', 973802, 800, 565),
    ('/images/projects/drift.gif', 'drift.gif', 'image/gif', 2327413, 800, 437),
    ('/images/projects/feltspace.gif', 'feltspace.gif', 'image/gif', 3915239, 800, 800),
    ('/images/projects/lavender-haze.gif', 'lavender-haze.gif', 'image/gif', 3791120, 800, 450),
    ('/images/projects/levelten-design-system.png', 'levelten-design-system.png', 'image/png', 547149, 1536, 1536),
    ('/images/projects/levelten-energy.png', 'levelten-energy.png', 'image/png', 511040, 1536, 1536),
    ('/images/projects/noya.png', 'noya.png', 'image/png', 303249, 2409, 1713),
    ('/images/projects/qlo-conversation.png', 'qlo-conversation.png', 'image/png', 1315996, 1536, 1536),
    ('/images/projects/qlo-cover.jpg', 'qlo-cover.jpg', 'image/jpeg', 103284, 1024, 552),
    ('/images/projects/qlo-mirror.gif', 'qlo-mirror.gif', 'image/gif', 4005235, 800, 499),
    ('/images/projects/robot-emotion.jpg', 'robot-emotion.jpg', 'image/jpeg', 2374867, 3130, 2587),
    ('/images/projects/sentimental-cloud.gif', 'sentimental-cloud.gif', 'image/gif', 3914877, 800, 450),
    ('/images/projects/spatial.gif', 'spatial.gif', 'image/gif', 3306778, 800, 450),
    ('/images/projects/touch-grass.gif', 'touch-grass.gif', 'image/gif', 4062394, 800, 800);

  UPDATE "homepage_cards" AS "card"
  SET "media_id" = "media"."id"
  FROM "media"
  WHERE "media"."source_path" = "card"."image"::text;

  ALTER TABLE "homepage_cards" ALTER COLUMN "media_id" SET NOT NULL;
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_cards" ADD CONSTRAINT "homepage_cards_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "homepage_cards_media_idx" ON "homepage_cards" USING btree ("media_id");`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DO $$
  BEGIN
    IF EXISTS (SELECT 1 FROM "media" WHERE "source_path" IS NULL) THEN
      RAISE EXCEPTION 'Cannot roll back card media while uploaded files exist.';
    END IF;
  END $$;

  UPDATE "homepage_cards" AS "card"
  SET "image" = "media"."source_path"::"enum_homepage_cards_image"
  FROM "media"
  WHERE "media"."id" = "card"."media_id";

  ALTER TABLE "homepage_cards" ALTER COLUMN "image" SET NOT NULL;
  ALTER TABLE "homepage_cards" DROP COLUMN "media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  DROP TABLE "media";`);
}
