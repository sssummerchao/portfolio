import type { CollectionConfig, Field } from "payload";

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
  admin: cardRows,
  fields: [cardTitle, body, image],
};

export const caseStudies: CollectionConfig = {
  slug: "case-studies",
  admin: { useAsTitle: "title" },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    // The pilot seeds the only record that has a matching page layout.
    create: () => false,
    delete: () => false,
  },
  fields: [
    { name: "slug", type: "text", unique: true, required: true, admin: { readOnly: true }, access: { update: () => false } },
    { name: "title", type: "text", required: true },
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
      name: "problem",
      type: "group",
      fields: [
        label, heading, body,
        {
          name: "challenges",
          type: "array",
          admin: cardRows,
          fields: [cardTitle, body, image],
        },
      ],
    },
    {
      name: "sections",
      type: "array",
      labels: { singular: "Section", plural: "Sections" },
      admin: cardRows,
      fields: [{ ...label, required: false }, heading, body, image, features],
    },
  ],
};
