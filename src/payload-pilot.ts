export function isPayloadPilotEnabled() {
  return (
    process.env.PAYLOAD_PILOT === "true" &&
    process.env.VERCEL_ENV !== "production" &&
    Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)
  );
}
