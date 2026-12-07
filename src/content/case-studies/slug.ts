import { isCaseStudySlug } from "../projects.ts";

const reservedSlugs = new Set(["admin", "api", "drift", "images", "qlo"]);

export function isNewCaseStudySlug(value: unknown): value is string {
  return typeof value === "string"
    && value.length <= 60
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    && !reservedSlugs.has(value)
    && !isCaseStudySlug(value);
}
