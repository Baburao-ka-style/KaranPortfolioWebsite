import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const studies = projects.filter((p) => p.caseStudy).map((p) => `/work/${p.slug}`);
  return ["", ...studies, "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
