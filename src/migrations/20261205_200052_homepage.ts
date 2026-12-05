import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_homepage_cards_image" AS ENUM('/images/projects/backbone-plm.png', '/images/projects/bone-hunters-exhibition.gif', '/images/projects/bone-hunters-table.gif', '/images/projects/community-threads-exhibition.gif', '/images/projects/community-threads-interface.gif', '/images/projects/community-threads-table.gif', '/images/projects/cyclist-safety.gif', '/images/projects/dear-future.gif', '/images/projects/drift.gif', '/images/projects/feltspace.gif', '/images/projects/lavender-haze.gif', '/images/projects/levelten-design-system.png', '/images/projects/levelten-energy.png', '/images/projects/noya.png', '/images/projects/qlo-conversation.png', '/images/projects/qlo-cover.jpg', '/images/projects/qlo-mirror.gif', '/images/projects/robot-emotion.jpg', '/images/projects/sentimental-cloud.gif', '/images/projects/spatial.gif', '/images/projects/touch-grass.gif');
  CREATE TYPE "public"."enum_homepage_cards_column" AS ENUM('left', 'middle', 'right');
  CREATE TYPE "public"."enum_homepage_cards_aspect" AS ENUM('1', '3/2', '4/3', '16/15', '16/9', 'auto');
  CREATE TABLE "homepage_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"external" boolean
  );

  CREATE TABLE "homepage_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"tag" varchar,
  	"award" varchar,
  	"href" varchar NOT NULL,
  	"image" "enum_homepage_cards_image" NOT NULL,
  	"column" "enum_homepage_cards_column" DEFAULT 'left' NOT NULL,
  	"aspect" "enum_homepage_cards_aspect" DEFAULT '4/3' NOT NULL
  );

  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"bio" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );

  ALTER TABLE "homepage_links" ADD CONSTRAINT "homepage_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_cards" ADD CONSTRAINT "homepage_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "homepage_links_order_idx" ON "homepage_links" USING btree ("_order");
  CREATE INDEX "homepage_links_parent_id_idx" ON "homepage_links" USING btree ("_parent_id");
  CREATE INDEX "homepage_cards_order_idx" ON "homepage_cards" USING btree ("_order");
  CREATE INDEX "homepage_cards_parent_id_idx" ON "homepage_cards" USING btree ("_parent_id");

  INSERT INTO "homepage" ("name", "bio", "created_at", "updated_at")
  VALUES ('Summer Chao', 'I’m an interaction designer and prototyper exploring how technology can create more meaningful connections between people, environments, and intelligent systems. I use rapid prototyping and experimentation to turn emerging technologies and ambiguous ideas into tangible, human-centered experiences.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

  INSERT INTO "homepage_links" ("_order", "_parent_id", "id", "label", "href", "external")
  VALUES
    (1, (SELECT "id" FROM "homepage"), 'd640c7421da066618a39daf4', 'Resume', 'https://drive.google.com/file/d/1nKTq6kQ2s8M2pfSVd6D4xU0qudHct9Ta/view?usp=sharing', true),
    (2, (SELECT "id" FROM "homepage"), '969ccbd3cf6300ecd5c88045', 'Email', 'mailto:ch.summer612@gmail.com?subject=Hey%2C%20let%27s%20chat!', false),
    (3, (SELECT "id" FROM "homepage"), 'dd84425b72da12c6c828339c', 'LinkedIn', 'https://www.linkedin.com/in/summer-chao-920547158', true);

  INSERT INTO "homepage_cards" ("_order", "_parent_id", "id", "title", "tag", "award", "href", "image", "column", "aspect")
  VALUES
    (1, (SELECT "id" FROM "homepage"), '297baab9aa672c0903ffe26f', COALESCE((SELECT NULLIF(BTRIM("title"), '') FROM "ambient_co_presence" ORDER BY "id" DESC LIMIT 1), 'Ambient Co-Presence'), 'Emotional Communication Devices', NULL, '/feltspace', '/images/projects/feltspace.gif', 'left', '16/15'),
    (2, (SELECT "id" FROM "homepage"), '38e52d36f4ddc8eeda3a8593', 'Real Time Sensing System for Cyclist Safety', 'Machine Learning / Embedded Sensor', NULL, 'https://drive.google.com/file/d/1u-IaH0O3K0RgmTTp6YyOSwgyMSxzvjjC/view?usp=sharing', '/images/projects/cyclist-safety.gif', 'left', '4/3'),
    (3, (SELECT "id" FROM "homepage"), 'f8944503f81e412541319e1f', 'The Bone Hunters', 'Interactive Table  / Prototyping', '🏆 Core77 / Indigo / MUSE', '/bone-hunters#interactive-table', '/images/projects/bone-hunters-table.gif', 'left', '4/3'),
    (4, (SELECT "id" FROM "homepage"), 'b2dc145ab86c169c83bce262', 'Qlo', 'Smart Mirror  / Prototyping', NULL, '/qlo#mirror', '/images/projects/qlo-mirror.gif', 'left', '4/3'),
    (5, (SELECT "id" FROM "homepage"), 'fef96109765fdeea47aa9e42', 'Community Threads', 'Interface Design  / Prototyping', NULL, '/community-threads#fabric-table', '/images/projects/community-threads-interface.gif', 'left', '4/3'),
    (6, (SELECT "id" FROM "homepage"), '9ed07a960b57a904d93db755', 'Backbone PLM', 'Enterprise SaaS', NULL, 'https://bamboorose.com/backbone/', '/images/projects/backbone-plm.png', 'left', '4/3'),
    (7, (SELECT "id" FROM "homepage"), 'ed4ee312fae003b62bee1c86', 'Lavender Haze', 'IoT Devices', NULL, '/lavender-haze', '/images/projects/lavender-haze.gif', 'middle', '4/3'),
    (8, (SELECT "id" FROM "homepage"), 'b9e998b692bd644267de027a', 'Spatial++', 'Real Time GenAI Interaction', NULL, '/spatial', '/images/projects/spatial.gif', 'middle', '4/3'),
    (9, (SELECT "id" FROM "homepage"), '38af702ff6d9c76d7a668ba1', 'Community Threads', 'Interactive Table  / Prototyping', NULL, '/community-threads#fabric-table', '/images/projects/community-threads-table.gif', 'middle', '4/3'),
    (10, (SELECT "id" FROM "homepage"), '7d2f3a921dc54205448cabd7', 'Qlo', 'Conversation AI', NULL, '/qlo', '/images/projects/qlo-cover.jpg', 'middle', '16/9'),
    (11, (SELECT "id" FROM "homepage"), '3b716f1b903041b2ddbb5534', 'Dear Future', 'Speculative Design', '🏆 FigBuild 2025 CMU winner', 'https://www.figma.com/proto/NQ7abvu9Ra4NIoS4i6vXU7/%E7%A7%98%E5%AF%86%E5%B0%8F%E6%97%A5%E8%A8%98-%F0%9F%AB%A6?page-id=25%3A566&node-id=52-1805&p=f&viewport=1315%2C-868%2C0.37&t=4w9r4aHVV7l8lJqG-1&scaling=scale-down-width&content-scaling=fixed', '/images/projects/dear-future.gif', 'middle', '4/3'),
    (12, (SELECT "id" FROM "homepage"), '0b7a461fefbb68e518e51884', 'Drift', 'Browser Extension  / Creative Coding', NULL, 'https://www.youtube.com/watch?v=n4d6gTFTqmE', '/images/projects/drift.gif', 'middle', '4/3'),
    (13, (SELECT "id" FROM "homepage"), 'cb7bad69a0b7ba7853d6736f', 'Sentimental Cloud', 'Soft Robotics Installation', NULL, '/sentimental-cloud', '/images/projects/sentimental-cloud.gif', 'right', '16/15'),
    (14, (SELECT "id" FROM "homepage"), 'd0947d78b1914ff54233babb', 'Community Threads', 'Interactive Exhibition', NULL, '/community-threads', '/images/projects/community-threads-exhibition.gif', 'right', '16/15'),
    (15, (SELECT "id" FROM "homepage"), '1148a5eadbbc2166ed06eefe', 'The Bone Hunters', 'Interactive Exhibition', '🏆 Core77 / Indigo / MUSE', '/bone-hunters', '/images/projects/bone-hunters-exhibition.gif', 'right', '16/15'),
    (16, (SELECT "id" FROM "homepage"), 'f438cade87533b56746a3c78', 'Noya', 'Creativity Tool', NULL, '/noya', '/images/projects/noya.png', 'right', '16/15'),
    (17, (SELECT "id" FROM "homepage"), 'af846e5f9fb79cbc119ca4ad', 'LevelTen Energy', '0-1 Product Design', NULL, '/levelten-energy', '/images/projects/levelten-energy.png', 'right', '16/15');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "homepage_links" CASCADE;
  DROP TABLE "homepage_cards" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TYPE "public"."enum_homepage_cards_image";
  DROP TYPE "public"."enum_homepage_cards_column";
  DROP TYPE "public"."enum_homepage_cards_aspect";`)
}
