import config from "@/payload.config";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { generatePageMetadata, RootPage } from "@payloadcms/next/views";
import { notFound } from "next/navigation";
import { importMap } from "../importMap";

type Props = {
  params: Promise<{ segments: string[] }>;
  searchParams: Promise<Record<string, string | string[]>>;
};

export function generateMetadata({ params, searchParams }: Props) {
  if (!isPayloadPilotEnabled()) notFound();
  return generatePageMetadata({ config, params, searchParams });
}

export default function AdminPage({ params, searchParams }: Props) {
  if (!isPayloadPilotEnabled()) notFound();
  return RootPage({ config, params, searchParams, importMap });
}
