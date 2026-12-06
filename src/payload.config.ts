import { postgresAdapter } from "@payloadcms/db-postgres";
import { join } from "node:path";
import { buildConfig } from "payload";
import { blobStorage } from "./payload/blob-storage.ts";
import { caseStudies } from "./payload/case-studies.ts";
import { homepage } from "./payload/homepage.ts";
import { media } from "./payload/media.ts";

const databaseUrl = process.env.DATABASE_URL;
if (
  process.env.PAYLOAD_PILOT === "true" &&
  !/^postgres(?:ql)?:\/\//.test(databaseUrl ?? "")
) {
  throw new Error("Set DATABASE_URL to the pilot database's PostgreSQL connection string.");
}

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? "",
  admin: {
    user: "users",
    importMap: {
      baseDir: join(process.cwd(), "src"),
      importMapFile: join(process.cwd(), "src/app/(payload)/admin/importMap.js"),
    },
  },
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    push: false,
    migrationDir: join(process.cwd(), "src/migrations"),
  }),
  graphQL: { disable: true },
  plugins: [blobStorage],
  collections: [{ slug: "users", auth: true, fields: [] }, media, caseStudies],
  globals: [
    homepage,
    {
      slug: "ambient-co-presence",
      admin: { hidden: true },
      access: {
        read: ({ req }) => Boolean(req.user),
        update: ({ req }) => Boolean(req.user),
      },
      fields: [{ name: "title", type: "text", maxLength: 100 }],
    },
  ],
});
