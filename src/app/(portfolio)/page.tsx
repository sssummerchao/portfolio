import { Hero } from "@/components/Hero";
import { ProjectGrid } from "@/components/ProjectGrid";
import { homeIntro } from "@/content/home-intro";
import { projects, type PortfolioCard } from "@/content/projects";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { connection } from "next/server";

async function getHomepage() {
  if (!isPayloadPilotEnabled()) return undefined;
  await connection();

  try {
    const [{ getPayload }, { default: config }] = await Promise.all([
      import("payload"),
      import("@/payload.config"),
    ]);
    const payload = await getPayload({ config });
    const homepage = await payload.findGlobal({ slug: "homepage", depth: 1, overrideAccess: true });
    return homepage.name ? homepage : undefined;
  } catch {
    console.error("Could not load the homepage from Payload.");
    return undefined;
  }
}

export default async function Home() {
  const homepage = await getHomepage();
  const intro = homepage
    ? {
        name: homepage.name,
        bio: homepage.bio,
        links: (homepage.links ?? []).map(({ external, ...link }) => ({
          ...link,
          external: Boolean(external),
        })),
      }
    : homeIntro;
  const cards = homepage
    ? (homepage.cards ?? []).map<PortfolioCard>((card, index) => {
        const { id, href, title, tag, award, image, media, column, aspect } = card;
        const selectedMedia = typeof media === "object" ? media : null;
        return {
          id: id ?? String(index),
          title,
          tag: tag ?? "",
          award: award ?? undefined,
          image: selectedMedia?.sourcePath ?? selectedMedia?.url ?? image ?? "",
          imageAlt: selectedMedia?.alt ?? "",
          column,
          aspect,
          link: { kind: /^https?:/i.test(href) ? "external" : "internal", href },
        };
      })
    : projects;
  return (
    <div>
      <Hero {...intro} />
      <ProjectGrid projects={cards} />
    </div>
  );
}
