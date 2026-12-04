import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return ["", "/features", "/how-it-works", "/pricing", "/faq", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));
}
