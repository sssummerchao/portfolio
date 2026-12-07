import type { Field } from "payload";

const image: Field = { name: "image", type: "upload", relationTo: "media", required: true };

export const editorialContent: Field = {
  name: "content",
  type: "array",
  labels: { singular: "Content group", plural: "Content groups" },
  admin: {
    condition: (_, section) => section.layout === "editorial",
    components: { RowLabel: "./payload/case-study-card-row-label.tsx#CaseStudyCardRowLabel" },
  },
  fields: [
    { name: "heading", label: "Group title", type: "text" },
    { name: "body", type: "textarea" },
    {
      name: "items",
      type: "array",
      labels: { singular: "Content item", plural: "Content items" },
      admin: {
        components: { RowLabel: "./payload/case-study-card-row-label.tsx#CaseStudyCardRowLabel" },
      },
      fields: [
        {
          name: "kind",
          type: "select",
          defaultValue: "image",
          required: true,
          options: [
            { label: "Text", value: "text" },
            { label: "Image", value: "image" },
            { label: "Gallery", value: "gallery" },
            { label: "Link", value: "link" },
            { label: "YouTube video", value: "youtube" },
          ],
        },
        { name: "text", type: "textarea", required: true, admin: { condition: (_, item) => item.kind === "text" } },
        { ...image, admin: { condition: (_, item) => item.kind === "image" } },
        {
          name: "gallery",
          type: "array",
          labels: { singular: "Image", plural: "Images" },
          admin: { condition: (_, item) => item.kind === "gallery" },
          fields: [image],
        },
        { name: "label", type: "text", required: true, admin: { condition: (_, item) => item.kind === "link" } },
        {
          name: "url",
          label: "Link URL",
          type: "text",
          required: true,
          admin: { condition: (_, item) => item.kind === "link" },
          validate: (value: unknown) => safeEditorialLink(value) ? true : "Enter an HTTPS URL.",
        },
        {
          name: "videoId",
          label: "YouTube video ID",
          type: "text",
          required: true,
          admin: { condition: (_, item) => item.kind === "youtube" },
          validate: (value: unknown) => isYouTubeId(value) ? true : "Enter the 11-character ID from the YouTube URL.",
        },
      ],
    },
  ],
};

export function safeEditorialLink(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return undefined;
  }
}

export function isYouTubeId(value: unknown): value is string {
  return typeof value === "string" && /^[\w-]{11}$/.test(value);
}
