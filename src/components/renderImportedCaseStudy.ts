import { createHash } from "node:crypto";
import type { CaseStudy, Media } from "../../payload-types";
import type {
  EditorialImport, ImportedImage, ImportedItem, ImportedSection, SourceSpan,
} from "@/content/case-studies/editorial-import";
import { isYouTubeId, safeEditorialLink } from "../payload/case-study-editorial.ts";

type Section = NonNullable<CaseStudy["sections"]>[number];
type Group = NonNullable<Section["content"]>[number];
type Item = NonNullable<Group["items"]>[number];
type Patch = { start: number; end: number; html: string };

function escapeHtml(value?: string | null) {
  return (value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function formatText(value?: string | null) {
  return escapeHtml(value).replace(/\r?\n/g, "<br/>");
}

function patch(span: SourceSpan, html: string): Patch {
  return { start: span[0], end: span[3], html };
}

function insert(offset: number, html: string): Patch {
  return { start: offset, end: offset, html };
}

function applyPatches(source: string, span: SourceSpan, changes: Patch[]) {
  let cursor = span[0];
  let result = "";
  for (const change of changes.sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (change.start < cursor || change.end > span[3]) {
      throw new Error("Invalid case study template positions.");
    }
    result += source.slice(cursor, change.start) + change.html;
    cursor = change.end;
  }
  return result + source.slice(cursor, span[3]);
}

function raw(source: string, span: SourceSpan) {
  return source.slice(span[0], span[3]);
}

function renderText(source: string, span: SourceSpan, original: string, value?: string | null) {
  if (value === original) return raw(source, span);
  if (!value) return "";
  return source.slice(span[0], span[1]) + formatText(value) + source.slice(span[2], span[3]);
}

function imageUrl(value?: number | Media | null) {
  if (!value || typeof value === "number" || !value.url) return undefined;
  const url = value.url;
  return /^\/(?![\/\\])/.test(url) ? url : safeEditorialLink(url);
}

function renderImage(source: string, image?: number | Media | null, original?: ImportedImage, className = "img-w-o-margin") {
  const url = imageUrl(image);
  if (!url || !image || typeof image === "number") return "";
  const alt = image.alt ?? "";
  if (!original) return `<img class="${className}" src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy"/>`;

  let markup = raw(source, original.span);
  if (url !== original.image) {
    markup = markup.replace(/\ssrc="[^"]*"/, () => ` src="${escapeHtml(url)}"`)
      .replace(/\s(?:srcset|sizes)="[^"]*"/g, "");
  }
  if (alt !== original.alt) {
    const attribute = ` alt="${escapeHtml(alt)}"`;
    markup = /\salt="[^"]*"/.test(markup)
      ? markup.replace(/\salt="[^"]*"/, () => attribute)
      : markup.replace(/^<img/, () => `<img${attribute}`);
  }
  return markup;
}

function renderGallery(source: string, item: Item, original?: Extract<ImportedItem, { kind: "gallery" }>) {
  const images = item.gallery ?? [];
  if (!original) {
    return `<div class="w-layout-grid grid-small">${images.map((entry) => renderImage(source, entry.image, undefined, "image-35")).join("")}</div>`;
  }
  const replacements = original.gallery.map((slot, index) =>
    patch(slot.span, renderImage(source, images[index]?.image, slot)),
  );
  const end = original.gallery.at(-1)?.span[3] ?? original.span[2];
  replacements.push(insert(end, images.slice(original.gallery.length)
    .map((entry) => renderImage(source, entry.image, undefined, "image-35")).join("")));
  return applyPatches(source, original.span, replacements);
}

function renderItem(source: string, item: Item, original?: ImportedItem) {
  switch (item.kind) {
    case "text":
      return original?.kind === "text" ? renderText(source, original.span, original.text, item.text)
        : `<p class="project-page-paragraph">${formatText(item.text)}</p>`;
    case "image":
      return renderImage(source, item.image, original?.kind === "image" ? original : undefined);
    case "gallery":
      return renderGallery(source, item, original?.kind === "gallery" ? original : undefined);
    case "link": {
      const url = safeEditorialLink(item.url);
      return url ? `<div class="external-link"><a class="link-block w-inline-block" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"><span class="external-link-text">${escapeHtml(item.label)}</span></a></div>` : "";
    }
    case "youtube": {
      if (!isYouTubeId(item.videoId)) return "";
      const url = `https://www.youtube.com/embed/${item.videoId}`;
      return original?.kind === "youtube"
        ? raw(source, original.span).replace(/\ssrc="[^"]*"/, () => ` src="${url}"`)
        : `<div class="w-video w-embed" style="padding-top:56.25%"><iframe class="youtube-embed" src="${url}" title="YouTube video" loading="lazy" allowfullscreen></iframe></div>`;
    }
  }
}

const sectionTags = { label: ["p", "titles"], heading: ["h1", "project-heading"], body: ["p", "project-page-paragraph"] } as const;

function descriptionField(field: keyof typeof sectionTags, value?: string | null) {
  if (!value) return "";
  const [tag, className] = sectionTags[field];
  return `<${tag} class="${className}">${formatText(value)}</${tag}>`;
}

function description(fields: { label?: string | null; heading?: string | null; body?: string | null }) {
  const html = descriptionField("label", fields.label)
    + descriptionField("heading", fields.heading) + descriptionField("body", fields.body);
  return html ? `<div class="title-description">${html}</div>` : "";
}

function renderGroup(source: string, group: Group) {
  return `<div class="w-layout-blockcontainer container-with-content w-container">${description(group)}${group.items?.map((item) => renderItem(source, item)).join("") ?? ""}</div>`;
}

function renderNewSection(source: string, section: Section) {
  const content = section.content?.map((group) => renderGroup(source, group)).join("") ?? "";
  const intro = description(section);
  return `<section class="project-section"><div class="w-layout-blockcontainer container-with-side-title w-container"><div class="w-layout-blockcontainer container-34 w-container">${intro ? `<div class="w-layout-blockcontainer container-with-content w-container">${intro}</div>` : ""}${content}<div class="divider"></div></div></div></section>`;
}

function renderSection(source: string, section: Section, original: ImportedSection) {
  const changes: Patch[] = [];
  const groups = section.content ?? [];
  const importedIndex = groups.findIndex((group) => group.id === `${original.id}-content`);
  const imported = groups[importedIndex];
  const items = imported?.items ?? [];
  const originalItems = new Map(original.items.map((item) => [item.id, item]));
  const render = (item: Item) => renderItem(source, item, item.id ? originalItems.get(item.id) : undefined);
  let addedFields = "";
  for (const field of ["label", "heading", "body"] as const) {
    const slot = original.fields[field];
    if (slot) {
      changes.push(patch(slot.span, renderText(source, slot.span, slot.value, section[field])));
    } else {
      addedFields += descriptionField(field, section[field]);
    }
  }
  for (const [index, slot] of original.items.entries()) {
    changes.push(patch(slot.span, items[index] ? render(items[index]) : ""));
  }
  const first = original.items[0]?.span[0] ?? original.span[2];
  const last = original.items.at(-1)?.span[3] ?? original.span[2];
  if (addedFields) changes.push(insert(first, `<div class="title-description">${addedFields}</div>`));
  if (imported) {
    changes.push(insert(first, description(imported)));
    changes.push(insert(last, items.slice(original.items.length).map(render).join("")));
  }
  if (importedIndex > 0) {
    changes.push(insert(original.span[1], groups.slice(0, importedIndex).map((group) => renderGroup(source, group)).join("")));
  }
  changes.push(insert(original.span[2], groups.slice(importedIndex + 1).map((group) => renderGroup(source, group)).join("")));
  return applyPatches(source, original.span, changes);
}

export function renderImportedCaseStudy(source: string, study: CaseStudy, original: EditorialImport) {
  if (createHash("sha256").update(source).digest("hex") !== original.sourceHash) {
    console.error(`The case study snapshot for ${original.slug} has changed. Regenerate its editorial import.`);
    return source;
  }

  const intro = original.intro;
  const details = study.details ?? [];
  const hasOriginalDetails = details.length === original.details.length && details.every(
    (detail, index) => detail.label === original.details[index].label && detail.body === original.details[index].body,
  );
  const introHtml = applyPatches(source, intro.span, [
    patch(intro.title, renderText(source, intro.title, original.title, study.title)),
    patch(intro.duration, renderText(source, intro.duration, original.duration, study.duration)),
    patch(intro.overview, renderText(source, intro.overview, original.overview, study.overview)),
    patch(intro.cover.span, renderImage(source, study.cover, intro.cover)),
    patch(intro.details, hasOriginalDetails ? raw(source, intro.details) : `<div class="_3-cols">${details.map((detail) =>
      `<div class="top-col"><p class="titles">${escapeHtml(detail.label)}</p><p class="text-in-card">${formatText(detail.body)}</p></div>`,
    ).join("")}</div>`),
  ]);

  const originals = new Map(original.sections.map((section) => [section.id, section]));
  const body = study.sections?.map((section) => {
    const template = section.id ? originals.get(section.id) : undefined;
    return template ? renderSection(source, section, template) : renderNewSection(source, section);
  }).join("") ?? "";
  return introHtml + body + raw(source, original.footer);
}
