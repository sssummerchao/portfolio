import { Fragment, type ReactNode } from "react";
import type { CaseStudy, Media } from "../../payload-types";
import original from "@/content/case-studies/feltspace-editorial.json";
import { isYouTubeId, safeEditorialLink } from "@/payload/case-study-editorial";
import { CaseStudyHtml } from "./CaseStudyHtml";

type Section = NonNullable<CaseStudy["sections"]>[number];
type ContentGroup = NonNullable<Section["content"]>[number];
type ContentItem = NonNullable<ContentGroup["items"]>[number];

const imageSources: Record<string, { srcset?: string; sizes?: string }> = original.images;
type ItemPresentation = {
  id: string;
  imageClass?: string;
  margin?: boolean;
  gallery?: { imageClass: string; gridId?: string | null }[];
};
const originalItems = new Map<string, ItemPresentation>(
  original.sections.flatMap((section) => section.content.flatMap((group) =>
    group.items.map((item) => [item.id, item] as const),
  )),
);

function StudyImage({ image, className, id }: { image?: number | Media | null; className: string; id?: string }) {
  if (!image || typeof image === "number" || !image.url) return null;
  const source = imageSources[image.url];

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.url} alt={image.alt ?? ""} loading="lazy" className={className}
    id={id} srcSet={source?.srcset} sizes={source?.sizes} />;
}

function Container({ name, children }: { name: string; children: ReactNode }) {
  return <div className={`w-layout-blockcontainer ${name} w-container`}>{children}</div>;
}

function ProjectSection({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <section className="project-section">
      <Container name="container-with-side-title">
        <Container name={wide ? "container-34" : "container-20"}>
          {children}
          <div className="divider" />
        </Container>
      </Container>
    </section>
  );
}

function ContentBlock({ item }: { item: ContentItem }) {
  const presentation = item.id ? originalItems.get(item.id) : undefined;

  switch (item.kind) {
    case "text":
      return <p className="project-page-paragraph">{item.text}</p>;
    case "image": {
      const image = <StudyImage image={item.image} className={presentation?.imageClass ?? "img-w-o-margin"} />;
      return presentation?.margin ? <div className="card-margin">{image}</div> : image;
    }
    case "gallery":
      return (
        <div className="w-layout-grid grid-small">
          {item.gallery?.map((entry, index) => {
            const slot = presentation?.gallery?.[index];
            return <StudyImage key={entry.id ?? index} image={entry.image}
              className={slot?.imageClass ?? "image-35"} id={slot?.gridId ?? undefined} />;
          })}
        </div>
      );
    case "link": {
      const href = safeEditorialLink(item.url);
      if (!href) return null;
      return (
        <div className="external-link">
          <a href={href} target="_blank" rel="noopener noreferrer" className="link-block w-inline-block">
            <div className="external-link-text">{item.label}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/case-studies/feltspace/64eac5203feded5cf7eddc6b_keyboard-arrow-top-right.svg"
              alt="" loading="lazy" className="link-icon" />
          </a>
        </div>
      );
    }
    case "youtube":
      return isYouTubeId(item.videoId) && (
        <div className="w-video w-embed" style={{ paddingTop: "56.17%" }}>
          <iframe className="youtube-embed" src={`https://www.youtube.com/embed/${item.videoId}`}
            title="YouTube video" loading="lazy" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      );
  }
}

function Description({ label, heading, body }: { label?: string | null; heading?: string | null; body?: string | null }) {
  if (!label && !heading && !body) return null;
  return (
    <div className="title-description">
      {label && <p className="titles">{label}</p>}
      {heading && <h2 className="project-heading">{heading}</h2>}
      {body && <p className="project-page-paragraph">{body}</p>}
    </div>
  );
}

function EditorialSection({ section }: { section: Section }) {
  const linksSection = section.id === "feltspace-section-1";
  const groups = section.content ?? [];
  return (
    <ProjectSection wide={!linksSection}>
      {groups.length ? groups.map((group, index) => (
        <Container key={group.id ?? index} name={linksSection ? "container-with-content-preview" : "container-with-content"}>
          {index === 0 && <Description label={section.label} heading={section.heading} body={section.body} />}
          <Description heading={group.heading} body={group.body} />
          {group.items?.map((item, itemIndex) => <ContentBlock item={item} key={item.id ?? itemIndex} />)}
        </Container>
      )) : (
        <Container name="container-with-content">
          <Description label={section.label} heading={section.heading} body={section.body} />
        </Container>
      )}
    </ProjectSection>
  );
}

export function EditorialStudy({ study }: { study: CaseStudy }) {
  return (
    <CaseStudyHtml title={study.title}>
      <ProjectSection>
        <Container name="container-with-content-preview">
          <div className="div-block-22">
            <div className="div-block-23"><p className="titles">{study.duration}</p></div>
            <div className="div-block-20">
              <h1 id={study.slug === "feltspace" ? "w-node-_9e044997-4a71-355a-c5b3-3714b0178c91-fb768292" : undefined} className="project-title">{study.title}</h1>
              <p className="overview-paragraph">{study.overview}</p>
            </div>
          </div>
          <StudyImage image={study.cover} className="top-imgg" />
          <div className="_3-cols">
            {study.details?.map((detail, index) => (
              <div className="top-col" key={detail.id ?? index}>
                <p className="titles">{detail.label}</p>
                <p className="text-in-card">
                  {detail.body.split("\n").map((line, lineIndex) => (
                    <Fragment key={lineIndex}>{lineIndex > 0 && <br />}{line}</Fragment>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </ProjectSection>
      {study.sections?.map((section, index) => <EditorialSection key={section.id ?? index} section={section} />)}
      <section className="footer">
        <Container name="footer-icon">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" loading="lazy" width={80} height={80} alt="" className="logo" />
        </Container>
      </section>
    </CaseStudyHtml>
  );
}
