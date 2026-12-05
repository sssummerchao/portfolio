export function getBlobOrigin() {
  const storeId = process.env.BLOB_STORE_ID?.replace(/^store_/i, "").toLowerCase();
  if (!storeId || !/^[a-z0-9]+$/.test(storeId)) return undefined;
  return `https://${storeId}.public.blob.vercel-storage.com`;
}
