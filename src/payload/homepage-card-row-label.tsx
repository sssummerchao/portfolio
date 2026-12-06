"use client";

import { useRowLabel } from "@payloadcms/ui";

export function HomepageCardRowLabel() {
  const { data } = useRowLabel<{ title?: string }>();

  return <>{data.title?.trim() || "Untitled card"}</>;
}
