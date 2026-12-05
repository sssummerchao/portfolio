"use client";

import { createClientUploadHandler } from "@payloadcms/plugin-cloud-storage/client";
import { formatAdminURL } from "payload/shared";

export const BlobUploadProvider = createClientUploadHandler({
  handler: async ({ apiRoute, file, serverHandlerPath, serverURL, updateFilename }) => {
    const endpoint = formatAdminURL({ apiRoute, path: serverHandlerPath, serverURL });
    const response = await fetch(endpoint, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name, mimeType: file.type, size: file.size }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.errors?.[0]?.message ?? "Could not start the image upload.");
    }

    const { url, filename, receipt } = await response.json();
    const uploaded = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!uploaded.ok) throw new Error("Blob storage did not accept the image.");

    updateFilename(filename);
    return receipt;
  },
});
