import config from "@/payload.config";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST } from "@payloadcms/next/routes";

function pilotOnly(handler: ReturnType<typeof REST_GET>): ReturnType<typeof REST_GET> {
  return (request, context) =>
    isPayloadPilotEnabled()
      ? handler(request, context)
      : Promise.resolve(new Response(null, { status: 404 }));
}

export const GET = pilotOnly(REST_GET(config));
export const POST = pilotOnly(REST_POST(config));
export const PATCH = pilotOnly(REST_PATCH(config));
export const DELETE = pilotOnly(REST_DELETE(config));
export const OPTIONS = pilotOnly(REST_OPTIONS(config));
