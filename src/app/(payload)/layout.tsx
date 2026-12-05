import "@payloadcms/next/css";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import { notFound } from "next/navigation";
import type { ServerFunctionClient } from "payload";
import config from "@/payload.config";
import { isPayloadPilotEnabled } from "@/payload-pilot";
import { importMap } from "./admin/importMap";

const serverFunction: ServerFunctionClient = async (args) => {
  "use server";
  if (!isPayloadPilotEnabled()) notFound();
  return handleServerFunctions({ ...args, config, importMap });
};

export const dynamic = "force-dynamic";

export default function PayloadLayout({ children }: LayoutProps<"/">) {
  if (!isPayloadPilotEnabled()) notFound();
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  );
}
