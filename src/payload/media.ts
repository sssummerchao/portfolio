import { APIError, type CollectionConfig } from "payload";
import { getBlobOrigin } from "./blob-store.ts";

export const mediaImageTypes = ["image/gif", "image/jpeg", "image/png", "image/webp"];

export const media: CollectionConfig = {
  slug: "media",
  admin: {
    useAsTitle: "filename",
    defaultColumns: ["filename", "alt"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user && getBlobOrigin()),
    update: ({ req }) =>
      req.user && getBlobOrigin() ? { sourcePath: { exists: false } } : false,
    delete: ({ req }) =>
      req.user && getBlobOrigin() ? { sourcePath: { exists: false } } : false,
  },
  hooks: {
    afterRead: [
      ({ doc }) => {
        if (doc.sourcePath) {
          doc.url = doc.sourcePath;
          doc.thumbnailURL = doc.sourcePath;
        }
        return doc;
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const homepage = await req.payload.findGlobal({
          slug: "homepage",
          depth: 0,
          overrideAccess: true,
          req,
        });
        if (homepage.cards?.some(({ media }) => media === id)) {
          throw new APIError("Choose another image on every card using this file before deleting it.", 409);
        }

        const { docs } = await req.payload.find({
          collection: "case-studies",
          depth: 0,
          limit: 1,
          overrideAccess: true,
          req,
          where: {
            or: [
              { cover: { equals: id } },
              { "sections.image": { equals: id } },
              { "sections.features.image": { equals: id } },
              { "sections.challenges.image": { equals: id } },
              { "sections.content.items.image": { equals: id } },
              { "sections.content.items.gallery.image": { equals: id } },
            ],
          },
        });
        if (docs.length) {
          throw new APIError("Choose another image in every case study using this file before deleting it.", 409);
        }
      },
    ],
  },
  fields: [
    { name: "alt", label: "Alt text", type: "text" },
    {
      name: "sourcePath",
      type: "text",
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
    },
  ],
  upload: {
    disableLocalStorage: true,
    mimeTypes: mediaImageTypes,
    crop: false,
    focalPoint: false,
  },
};
