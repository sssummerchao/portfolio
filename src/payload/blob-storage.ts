import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import type { Adapter } from "@payloadcms/plugin-cloud-storage/types";
import {
  buildStoragePathData,
  getStorageFilePath,
  initClientUploads,
  resolveSignedURLKey,
} from "@payloadcms/plugin-cloud-storage/utilities";
import { del, issueSignedToken, presignUrl, put } from "@vercel/blob";
import { createReadStream } from "node:fs";
import {
  APIError,
  CLIENT_UPLOAD_TEMP_FILE_PATH_CONTEXT_KEY,
  type PayloadRequest,
  type Plugin,
} from "payload";
import { assertClientUploadAccess, assertClientUploadAllowed } from "payload/internal";
import { getBlobOrigin } from "./blob-store.ts";
import { mediaImageTypes } from "./media.ts";

const collectionSlug = "media";
const collectionPrefix = "portfolio";
const maximumImageSize = 25 * 1024 * 1024;

async function signImageUpload(req: PayloadRequest) {
  if (!req.user) throw new APIError("Sign in to upload an image.", 401);
  await assertClientUploadAccess({ collectionSlug, req });

  const input = await req.json?.().catch(() => null);
  const { filename, mimeType, size } = input ?? {};
  if (
    typeof filename !== "string" ||
    typeof mimeType !== "string" ||
    !mediaImageTypes.includes(mimeType)
  ) {
    throw new APIError("Choose a GIF, JPEG, PNG, or WebP image.", 400);
  }
  if (!Number.isSafeInteger(size) || size <= 0 || size > maximumImageSize) {
    throw new APIError("Choose an image no larger than 25 MiB.", 400);
  }

  assertClientUploadAllowed({
    collection: req.payload.collections[collectionSlug].config,
    filename,
    mimeType,
  });
  const upload = await resolveSignedURLKey({ collectionPrefix, collectionSlug, filename, req });
  const token = await issueSignedToken({
    pathname: upload.storageFilePath,
    operations: ["put"],
    allowedContentTypes: [mimeType],
    maximumSizeInBytes: size,
    validUntil: Date.now() + 5 * 60_000,
  });
  const { presignedUrl } = await presignUrl(token, {
    access: "public",
    operation: "put",
    pathname: upload.storageFilePath,
    allowOverwrite: false,
    addRandomSuffix: false,
  });

  return Response.json(
    {
      url: presignedUrl,
      filename: upload.sanitizedFilename,
      receipt: upload.clientUploadContext,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function createBlobAdapter(origin: string): Adapter {
  function fileUrl(key: string) {
    return `${origin}/${key.split("/").map(encodeURIComponent).join("/")}`;
  }

  return ({ collection, prefix }) => ({
    name: "vercel-blob-oidc",
    clientUploads: true,
    requiresClientUploadReceipt: true,
    generateURL: ({ filename, prefix: docPrefix }) => fileUrl(
      buildStoragePathData({ collectionPrefix: prefix, docPrefix, filename }).storageFilePath,
    ),
    handleUpload: async ({ file, req, storageFilePath }) => {
      if (file.filesize > maximumImageSize) {
        throw new APIError("Choose an image no larger than 25 MiB.", 400);
      }
      const body = file.tempFilePath ? createReadStream(file.tempFilePath) : file.buffer;
      const isProcessedClientUpload = Boolean(
        file.tempFilePath && file.tempFilePath === req.context?.[CLIENT_UPLOAD_TEMP_FILE_PATH_CONTEXT_KEY],
      );
      await put(storageFilePath, body, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: isProcessedClientUpload,
        contentType: file.mimeType,
      });
    },
    handleDelete: ({ storageFilePath }) => del(fileUrl(storageFilePath)),
    staticHandler: async (req, { doc, params: { clientUploadContext, filename } }) => {
      // Payload verifies the receipt before fetching the image to validate its bytes.
      const key = await getStorageFilePath({ collection, collectionPrefix: prefix, doc, filename, req, clientUploadContext });
      const range = req.headers.get("range");
      const response = await fetch(fileUrl(key), {
        cache: "no-store",
        headers: range ? { Range: range } : undefined,
        redirect: "error",
      });
      if (!response.ok) throw new APIError("Could not read the uploaded image from Blob.", 400);
      return response;
    },
  });
}

export const blobStorage: Plugin = (config) => {
  const origin = getBlobOrigin();
  const collections = { media: { prefix: collectionPrefix } };
  initClientUploads({
    clientHandler: "./payload/blob-upload-client.ts#BlobUploadProvider",
    collections,
    config,
    enabled: Boolean(origin),
    serverHandler: signImageUpload,
    serverHandlerPath: "/portfolio-image-upload",
  });

  return cloudStoragePlugin({
    alwaysInsertFields: true,
    enabled: Boolean(origin),
    collections: {
      media: {
        ...collections.media,
        adapter: origin ? createBlobAdapter(origin) : null,
        // All files in this store are intended for display on the portfolio.
        disablePayloadAccessControl: true,
      },
    },
  })(config);
};
