import type { CollectionConfig, Field } from "payload";
import { editorialContent } from "./case-study-editorial.ts";
import { isNewCaseStudySlug } from "../content/case-studies/slug.ts";

const label: Field = {
  name: "label",
  label: "Section label",
  type: "text",
  required: true,
  admin: { description: "The short line displayed above the section title on the page." },
};
const heading: Field = { name: "heading", label: "Section title", type: "text", required: true };
const cardTitle = { ...heading, label: "Card title" };
const cardRows = {
  components: { RowLabel: "./payload/case-study-card-row-label.tsx#CaseStudyCardRowLabel" },
};
const body: Field = { name: "body", type: "textarea", required: true };
const image: Field = {
  name: "image",
  type: "upload",
  relationTo: "media",
  required: true,
};
const features: Field = {
  name: "features",
  type: "array",
  labels: { singular: "Feature", plural: "Features" },
  admin: {
    ...cardRows,
    condition: (_, section) => section.layout === "features",
  },
  fields: [cardTitle, body, image],
};
const challenges: Field = {
  name: "challenges",
  type: "array",
  labels: { singular: "Challenge", plural: "Challenges" },
  admin: {
    ...cardRows,
    condition: (_, section) => section.layout === "challenges",
  },
  fields: [cardTitle, body, image],
};

export const caseStudies: CollectionConfig = {
  slug: "case-studies",
  admin: {
    useAsTitle: "title",
    preview: (doc) => doc.slug ? `/${doc.slug}` : null,
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    delete: () => false,
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug",
      label: "URL slug",
      type: "text",
      unique: true,
      required: true,
      admin: { description: "Use lowercase letters, numbers, and hyphens, such as my-project. This sets the URL when you create the case study." },
      access: { update: () => false },
      validate: (value: unknown, { operation }: { operation?: string }) =>
        operation !== "create" || isNewCaseStudySlug(value)
          ? true
          : "Enter an available URL slug of up to 60 lowercase letters, numbers, and hyphens.",
    },
    { name: "duration", label: "Duration and year", type: "text", required: true },
    { name: "overview", type: "textarea", required: true },
    { ...image, name: "cover" },
    {
      name: "details",
      type: "array",
      admin: cardRows,
      fields: [{ name: "label", label: "Card title", type: "text", required: true }, body],
    },
    {
      name: "sections",
      type: "array",
      labels: { singular: "Section", plural: "Sections" },
      admin: cardRows,
      fields: [
        {
          name: "layout",
          type: "select",
          required: true,
          filterOptions: ({ data, options }) => options.filter((option) => {
            const value = typeof option === "string" ? option : option.value;
            return (value === "editorial") === (data.slug !== "qlo");
          }),
          options: [
            { label: "Features", value: "features" },
            { label: "Challenges", value: "challenges" },
            { label: "Editorial", value: "editorial" },
          ],
        },
        { ...label, required: false },
        { ...heading, required: false },
        { ...body, required: false },
        { ...image, required: false, admin: { condition: (_, section) => section.layout !== "editorial" } },
        features,
        challenges,
        editorialContent,
      ],
    },
  ],
};
