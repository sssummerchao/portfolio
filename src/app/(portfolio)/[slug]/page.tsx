import { EditorialStudy } from "@/components/EditorialStudy";
import { renderImportedCaseStudy } from "@/components/renderImportedCaseStudy";
import { editorialImports } from "@/content/case-studies/editorial-import";
import { isNewCaseStudySlug } from "@/content/case-studies/slug";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { connection } from "next/server";
import { cache } from "react";
import { CaseStudyHtml } from "@/components/CaseStudyHtml";
import {
  caseStudySlugs,
  isCaseStudySlug,
  type CaseStudySlug,
} from "@/content/projects";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";

const titles: Record<CaseStudySlug, string> = {
  feltspace: "FeltSpace",
  "bone-hunters": "The Bone Hunters",
  "community-threads": "Community Threads",
  "lavender-haze": "Lavender Haze",
  spatial: "Spatial++",
  "levelten-energy": "LevelTen Energy",
  "sentimental-cloud": "Sentimental Cloud",
  noya: "Noya",
};

const getCaseStudy = cache(async (slug: string) => {
  if (!isPayloadPilotEnabled()) return undefined;
  await connection();

  try {
    const [{ getPayload }, { default: config }] = await Promise.all([
      import("payload"),
      import("@/payload.config"),
    ]);
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "case-studies",
      where: { slug: { equals: slug } },
      depth: 1,
      limit: 1,
      overrideAccess: true,
    });
    return docs[0];
  } catch {
    console.error(`Could not load case study ${slug} from Payload.`);
    return undefined;
  }
});

function loadCaseStudyHtml(slug: CaseStudySlug) {
  const path = join(process.cwd(), "src/content/case-studies", `${slug}.html`);
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isCaseStudySlug(slug) && !isNewCaseStudySlug(slug)) return {};
  const study = await getCaseStudy(slug);
  return { title: study?.title ?? (isCaseStudySlug(slug) ? titles[slug] : undefined) };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const imported = isCaseStudySlug(slug);
  if (!imported && !isNewCaseStudySlug(slug)) notFound();

  const study = await getCaseStudy(slug);
  if (study && (!imported || slug === "feltspace")) return <EditorialStudy study={study} />;
  if (!imported) notFound();

  const html = loadCaseStudyHtml(slug);
  if (!html) notFound();

  const original = editorialImports[slug];
  const content = study && original ? renderImportedCaseStudy(html, study, original) : html;
  return <CaseStudyHtml title={study?.title ?? titles[slug]} html={content} />;
}
