import { api, type McpListing } from "@/lib/api/client";
import data from "./servers.json";
import { MCP_CATEGORIES } from "./categories";
import type { McpCategorySlug, McpServer } from "./types";

export { MCP_CATEGORIES } from "./categories";

export type { McpServer, McpCategorySlug } from "./types";

/** Date the directory data was last reviewed against each server's README and docs. */
export const MCP_UPDATED = "2026-11-30";


const CURATED = (data as McpServer[]).slice().sort((a, b) => a.name.localeCompare(b.name));
const TRANSPORTS = new Set(["stdio", "http", "sse"]);
const str = (v: unknown, max = 2000) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** Maps an approved maker listing (submission + its app) to a directory entry. */
function fromListing(l: McpListing): McpServer | null {
  let d: Record<string, unknown>;
  try { d = JSON.parse(l.mcpDetails); } catch { return null; }
  const category = (str(d.category) ?? "developer-tools") as McpCategorySlug;
  if (!(category in MCP_CATEGORIES)) return null;
  const tools = Array.isArray(d.tools) ? d.tools.flatMap((t) => (t && typeof t === "object" && str((t as Record<string, unknown>).name, 80) ? [{ name: str((t as Record<string, unknown>).name, 80)!, description: str((t as Record<string, unknown>).description, 300) ?? "" }] : [])).slice(0, 40) : [];
  const json = d.json && typeof d.json === "object" && (d.json as { mcpServers?: unknown }).mcpServers ? (d.json as McpServer["install"]["json"]) : undefined;
  const remote = str(d.remoteUrl, 500);
  const paragraphs = (l.description ?? l.shortDescription).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).slice(0, 6);
  return {
    slug: l.slug,
    name: l.name,
    publisher: l.name,
    official: false,
    category,
    summary: l.shortDescription,
    description: paragraphs,
    repo: str(d.repo, 500),
    docs: str(d.docs, 500) ?? l.websiteUrl,
    remoteUrl: remote,
    transports: (Array.isArray(d.transports) ? d.transports.filter((t): t is "stdio" | "http" | "sse" => typeof t === "string" && TRANSPORTS.has(t)) : []),
    auth: str(d.auth, 200) ?? "See the docs",
    install: { claudeCode: str(d.claudeCode, 500) ?? undefined, json, remote: remote ?? undefined },
    tools,
    requirements: [],
    license: str(d.license, 80),
    appSlug: l.slug,
    faq: [],
  };
}

/** Curated entries plus approved maker listings (curated wins on a slug clash). */
export async function loadMcp(): Promise<McpServer[]> {
  let listed: McpServer[] = [];
  try {
    listed = (await api.mcpListings()).map(fromListing).filter((s): s is McpServer => s !== null);
  } catch {
    listed = [];
  }
  const taken = new Set(CURATED.map((s) => s.slug));
  return [...CURATED, ...listed.filter((s) => !taken.has(s.slug) && !RESERVED.has(s.slug))].sort((a, b) => a.name.localeCompare(b.name));
}

const RESERVED = new Set(["claude-code", "what-is-mcp", "category"]);

export const mcpServers = () => CURATED;
export const mcpServer = (slug: string) => CURATED.find((s) => s.slug === slug);
export const findMcp = (list: McpServer[], slug: string) => list.find((s) => s.slug === slug);
export const mcpByCategory = (c: McpCategorySlug, list: McpServer[] = CURATED) => list.filter((s) => s.category === c);
export async function mcpForApp(appSlug: string) {
  return (await loadMcp()).find((s) => s.appSlug === appSlug);
}

/** Categories with at least this many servers get their own indexable page. */
export const MIN_CATEGORY_SERVERS = 2;
export const mcpCategoriesInUse = (list: McpServer[] = CURATED) =>
  (Object.keys(MCP_CATEGORIES) as McpCategorySlug[])
    .map((slug) => ({ slug, ...MCP_CATEGORIES[slug], count: mcpByCategory(slug, list).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

/** Same category first, then official servers, excluding the current one. */
export function relatedMcp(server: McpServer, list: McpServer[] = CURATED, n = 6) {
  return list.filter((s) => s.slug !== server.slug)
    .sort((a, b) => Number(b.category === server.category) - Number(a.category === server.category) || Number(b.official) - Number(a.official))
    .slice(0, n);
}

/** Client configs derived from the documented command or remote URL, in each client's own format. */
export function mcpConfigs(s: McpServer) {
  const key = s.slug;
  const local = s.install.json ? Object.values(s.install.json.mcpServers)[0] : undefined;
  const remote = s.install.remote ?? s.remoteUrl ?? undefined;
  const out: { client: string; file: string; code: string; lang: "bash" | "json" }[] = [];

  if (s.install.claudeCode) out.push({ client: "Claude Code", file: "Terminal", code: s.install.claudeCode, lang: "bash" });
  else if (remote) out.push({ client: "Claude Code", file: "Terminal", code: `claude mcp add --transport http ${key} ${remote}`, lang: "bash" });

  if (local?.command) {
    const desktop = JSON.stringify({ mcpServers: { [key]: local } }, null, 2);
    out.push({ client: "Claude Desktop", file: "claude_desktop_config.json", code: desktop, lang: "json" });
    out.push({ client: "Cursor", file: ".cursor/mcp.json", code: desktop, lang: "json" });
    out.push({ client: "VS Code", file: ".vscode/mcp.json", code: JSON.stringify({ servers: { [key]: { type: "stdio", ...local } } }, null, 2), lang: "json" });
  } else if (remote) {
    out.push({ client: "Cursor", file: ".cursor/mcp.json", code: JSON.stringify({ mcpServers: { [key]: { url: remote } } }, null, 2), lang: "json" });
    out.push({ client: "VS Code", file: ".vscode/mcp.json", code: JSON.stringify({ servers: { [key]: { type: "http", url: remote } } }, null, 2), lang: "json" });
  }
  return out;
}
