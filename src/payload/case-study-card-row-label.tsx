"use client";

import { useRowLabel } from "@payloadcms/ui";

export function CaseStudyCardRowLabel() {
  const { data } = useRowLabel<{ heading?: string; label?: string }>();

  return <>{(data.heading ?? data.label)?.trim() || "Untitled card"}</>;
}
