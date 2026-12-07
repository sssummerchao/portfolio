import studies from "./editorial-studies.json" with { type: "json" };

export type SourceSpan = readonly [start: number, openEnd: number, closeStart: number, end: number];
export type ImportedImage = { image: string; alt: string; span: SourceSpan };
export type ImportedItem = { id: string; span: SourceSpan } & (
  | { kind: "text"; text: string }
  | { kind: "image"; image: string; alt: string }
  | { kind: "gallery"; gallery: ImportedImage[] }
  | { kind: "youtube"; videoId: string }
);
type SectionField = "label" | "heading" | "body";
export type ImportedSection = {
  id: string;
  span: SourceSpan;
  fields: Partial<Record<SectionField, { value: string; span: SourceSpan }>>;
  items: ImportedItem[];
};
export type EditorialImport = {
  slug: string;
  title: string;
  duration: string;
  overview: string;
  cover: string;
  details: { label: string; body: string }[];
  media: Record<string, string>;
  sourceHash: string;
  intro: {
    span: SourceSpan;
    title: SourceSpan;
    duration: SourceSpan;
    overview: SourceSpan;
    cover: ImportedImage;
    details: SourceSpan;
  };
  sections: ImportedSection[];
  footer: SourceSpan;
};

// The importer derives these spans from the exact snapshot identified by sourceHash.
export const editorialImports = studies as unknown as Readonly<Record<string, EditorialImport | undefined>>;
