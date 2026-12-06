import type { CollectionConfig, Field } from "payload";

const label: Field = { name: "label", type: "text", required: true };
const heading: Field = { name: "heading", type: "text", required: true };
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
  fields: [heading, body, image],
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
    { name: "details", type: "array", fields: [label, body] },
    {
      name: "problem",
      type: "group",
      fields: [
        label, heading, body,
        {
          name: "challenges",
          type: "array",
          fields: [heading, body, image],
        },
      ],
    },
    { name: "assistant", label: "Shopping assistant", type: "group", fields: [label, heading, body, image, features] },
    { name: "mirror", label: "In-store mirror", type: "group", fields: [heading, body, image, features] },
  ],
};
