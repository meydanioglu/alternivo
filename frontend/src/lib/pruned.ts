import pruned from "@/content/seo/pruned.json";

/**
 * Comparison and alternatives pages with zero Google impressions (Aug–Nov 2026 GSC export), pulled from the
 * index after the Nov 8 site-wide demotion. They stay live for visitors; noindex,follow and out of the sitemap.
 */
const PRUNED = new Set<string>(pruned);
export const isPruned = (path: string) => PRUNED.has(path);
