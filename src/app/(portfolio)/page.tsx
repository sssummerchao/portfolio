import { Hero } from "@/components/Hero";
import { ProjectGrid } from "@/components/ProjectGrid";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { connection } from "next/server";

async function getAmbientTitle() {
  if (!isPayloadPilotEnabled()) return undefined;
  await connection();

  try {
    const [{ getPayload }, { default: config }] = await Promise.all([
      import("payload"),
      import("@/payload.config"),
    ]);
    const payload = await getPayload({ config });
    const project = await payload.findGlobal({
      slug: "ambient-co-presence",
      overrideAccess: true,
    });
    return typeof project.title === "string" ? project.title.trim() || undefined : undefined;
  } catch {
    console.error("Could not load the Ambient Co-Presence title from Payload.");
    return undefined;
  }
}

export default async function Home() {
  const ambientTitle = await getAmbientTitle();
  return (
    <div>
      <Hero />
      <ProjectGrid ambientTitle={ambientTitle} />
    </div>
  );
}
