import Link from "next/link";
import { connection } from "next/server";
import { cache, Fragment } from "react";
import type { Media } from "../../../../payload-types";
import qlo from "@/content/case-studies/qlo.json";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import styles from "./qlo.module.css";

const mirrorSectionId = `${qlo.slug}-mirror`;
const fallback = {
  ...qlo,
  sections: [
    { ...qlo.problem, id: `${qlo.slug}-problem`, layout: "challenges" as const },
    { ...qlo.assistant, id: `${qlo.slug}-assistant`, layout: "features" as const },
    { ...qlo.mirror, id: mirrorSectionId, label: null, layout: "features" as const },
  ],
};

const getQlo = cache(async () => {
  if (!isPayloadPilotEnabled()) return fallback;
  await connection();

  try {
    const [{ getPayload }, { default: config }] = await Promise.all([
      import("payload"),
      import("@/payload.config"),
    ]);
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "case-studies",
      where: { slug: { equals: qlo.slug } },
      depth: 1,
      limit: 1,
      overrideAccess: true,
    });
    return docs[0] ?? fallback;
  } catch {
    console.error("Could not load the Qlo case study from Payload.");
    return fallback;
  }
});

export async function generateMetadata() {
  return { title: (await getQlo()).title };
}

type StudyImage = string | number | Media | null | undefined;

function CaseStudyImage({ image, className }: { image: StudyImage; className: string }) {
  const media = image && typeof image === "object" ? image : undefined;
  const src = typeof image === "string" ? image : media?.url;
  const alt = media?.alt ?? "";
  if (!src) return null;

  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={src} alt={alt} />;
}

type SectionCard = { id?: string | null; heading: string; body: string; image: StudyImage };

function StudySection({
  section,
  id,
}: {
  section: {
    label?: string | null;
    heading?: string | null;
    body?: string | null;
    layout: "features" | "challenges" | "editorial";
    image?: StudyImage;
    features?: SectionCard[] | null;
    challenges?: SectionCard[] | null;
  };
  id?: string;
}) {
  return (
    <section className={styles.section} id={id}>
      <div className={styles.container}>
        {section.label && <p className={styles.eyebrow}>{section.label}</p>}
        <h2 className={styles.title}>{section.heading}</h2>
        <p className={styles.paragraphWide}>{section.body}</p>
        <CaseStudyImage image={section.image} className={styles.contentImg} />
        {section.layout === "challenges" ? (
          <div className={styles.challengeGrid}>
            {section.challenges?.map((challenge, index) => (
              <div key={challenge.id ?? index} className={styles.challengeCard}>
                <CaseStudyImage image={challenge.image} className={styles.emoji} />
                <p className={styles.challengeTitle}>{challenge.heading}</p>
                <p className={styles.challengeText}>{challenge.body}</p>
              </div>
            ))}
          </div>
        ) : (
          section.features?.map((feature, index) => (
            <div className={styles.feature} key={feature.id ?? index}>
              <h3 className={styles.featureTitle}>{feature.heading}</h3>
              <p className={styles.paragraphWide}>{feature.body}</p>
              <CaseStudyImage image={feature.image} className={styles.contentImg} />
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default async function QloPage() {
  const study = await getQlo();

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.home}>
        ← Home
      </Link>

      <section className={styles.section}>
        <div className={styles.containerPreview}>
          <div className={styles.intro}>
            <div className={styles.dateRow}>
              <p className={styles.eyebrow}>{study.duration}</p>
            </div>
            <div className={styles.introGrid}>
              <h1 className={styles.title}>{study.title}</h1>
              <p className={styles.overview}>{study.overview}</p>
            </div>
          </div>
          <CaseStudyImage image={study.cover} className={styles.heroImg} />
          <div className={styles.metaGrid}>
            {study.details?.map((detail, index) => (
              <div className={styles.metaCol} key={index}>
                <p className={styles.eyebrow}>{detail.label}</p>
                <p className={styles.metaText}>
                  {detail.body.split("\n").map((line, lineIndex) => (
                    <Fragment key={lineIndex}>
                      {lineIndex > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {study.sections?.map((section, index) => (
        <StudySection
          key={section.id ?? index}
          section={section}
          id={section.id === mirrorSectionId ? "mirror" : undefined}
        />
      ))}

      <section className={styles.footer}>
        <div className={styles.footerIcon}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.logo} src="/images/logo.png" width={80} height={80} alt="" />
        </div>
      </section>
    </div>
  );
}
