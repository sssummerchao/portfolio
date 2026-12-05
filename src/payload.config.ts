import { postgresAdapter } from "@payloadcms/db-postgres";
import { join } from "node:path";
import { buildConfig } from "payload";
import { homepage } from "./payload/homepage.ts";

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
      importMapFile: join(process.cwd(), "src/app/(payload)/admin/importMap.js"),
    },
  },
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    push: false,
    migrationDir: join(process.cwd(), "src/migrations"),
  }),
  graphQL: { disable: true },
  collections: [{ slug: "users", auth: true, fields: [] }],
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
