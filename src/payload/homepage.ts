import type { GlobalConfig } from "payload";
import { imageAspects, projectColumns, projects } from "../content/projects.ts";

const extraThumbnails = [
  "levelten-design-system.png",
  "qlo-conversation.png",
  "robot-emotion.jpg",
  "touch-grass.gif",
];

const thumbnails = [
  ...new Set([
    ...projects.map(({ image }) => image),
    ...extraThumbnails.map((file) => `/images/projects/${file}`),
  ]),
].sort().map((value) => ({ label: value.split("/").at(-1) ?? value, value }));

function validateHref(value?: null | string) {
  if (typeof value !== "string" || /[\\\s\u0000-\u001f\u007f]/.test(value)) {
    return "Enter a portfolio path, web URL, or email link.";
  }
  if (/^\/(?!\/)/.test(value)) return true;
  try {
    const url = new URL(value);
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return true;
  } catch {
    return "Enter a portfolio path, web URL, or email link.";
  }
  return "Enter a portfolio path, web URL, or email link.";
}

export const homepage: GlobalConfig = {
  slug: "homepage",
  label: "Homepage",
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "name", label: "Display name", type: "text", required: true },
    { name: "bio", type: "textarea", required: true },
    {
      name: "links",
      label: "Contact links",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "href", label: "URL", type: "text", required: true, validate: validateHref },
        { name: "external", label: "Open in a new tab", type: "checkbox" },
      ],
    },
    {
      name: "cards",
      label: "Project cards",
      type: "array",
      admin: {
        initCollapsed: true,
        description: "Drag to set the card order used by the homepage.",
        components: { RowLabel: "./payload/homepage-card-row-label.tsx#HomepageCardRowLabel" },
      },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "tag", type: "text" },
        { name: "award", type: "text" },
        { name: "href", label: "Destination", type: "text", required: true, validate: validateHref },
        {
          name: "media",
          label: "Card image",
          type: "upload",
          relationTo: "media",
          required: true,
          admin: { description: "Upload an image or select one from the Media library." },
        },
        // Keep the previous asset reference through the preview rollout.
        { name: "image", type: "select", options: thumbnails, admin: { hidden: true } },
        {
          name: "column",
          type: "select",
          options: [...projectColumns],
          required: true,
          defaultValue: "left",
          admin: { description: "Saved for the original three-column layout." },
        },
        { name: "aspect", label: "Thumbnail aspect ratio", type: "select", options: [...imageAspects], required: true, defaultValue: "4/3" },
      ],
    },
  ],
};
