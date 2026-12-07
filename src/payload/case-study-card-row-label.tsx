"use client";

import { useRowLabel } from "@payloadcms/ui";

export function CaseStudyCardRowLabel() {
  const { data } = useRowLabel<{ heading?: string; label?: string; text?: string; kind?: string; items?: unknown[] }>();
  const titles: Record<string, string> = {
    image: "Image", gallery: "Gallery", link: "Link", youtube: "YouTube video", text: "Text",
  };
  const preview = data.text?.trim().split("\n")[0]?.slice(0, 64);

  return <>{data.heading?.trim() || data.label?.trim() || preview
    || titles[data.kind ?? ""] || (data.items ? "Content group" : "Untitled card")}</>;
}
