import data from "./servers.json";
import type { McpCategorySlug, McpServer } from "./types";

export type { McpServer, McpCategorySlug } from "./types";

/** Date the directory data was last reviewed against each server's README and docs. */
export const MCP_UPDATED = "2026-11-30";

export const MCP_CATEGORIES: Record<McpCategorySlug, { name: string; title: string; intro: string }> = {
  "developer-tools": { name: "Developer tools", title: "Developer Tools", intro: "Servers that let an AI assistant work with code hosting, issue trackers, testing frameworks and developer docs." },
  databases: { name: "Databases", title: "Database", intro: "Servers that let an AI assistant inspect schemas, run queries and manage data in SQL and NoSQL databases." },
  "cloud-devops": { name: "Cloud & DevOps", title: "Cloud & DevOps", intro: "Servers for cloud platforms, infrastructure as code, containers and deployment pipelines." },
  "browser-automation": { name: "Browser automation", title: "Browser Automation", intro: "Servers that drive a real browser so an assistant can open pages, click, fill forms, take screenshots and test web apps." },
  productivity: { name: "Productivity", title: "Productivity", intro: "Servers for notes, documents, project management, automation platforms and workplace suites." },
  design: { name: "Design & 3D", title: "Design & 3D", intro: "Servers that connect assistants to design files, 3D tools and game engines." },
  "data-analytics": { name: "Data & analytics", title: "Data & Analytics", intro: "Servers for data warehouses, BI models and analytics engineering." },
  "search-web": { name: "Search & web data", title: "Search & Web Scraping", intro: "Servers that give assistants live web search, page fetching and structured scraping." },
  communication: { name: "Communication", title: "Communication", intro: "Servers for team chat, email and messaging." },
  "crm-sales": { name: "CRM & sales", title: "CRM & Sales", intro: "Servers that read and update CRM records, deals and customer data." },
  "payments-commerce": { name: "Payments & commerce", title: "Payments & E-commerce", intro: "Servers for payment platforms and online stores." },
  "ai-memory": { name: "Core & memory", title: "Core Utility", intro: "General-purpose reference servers: file access, fetching URLs, persistent memory, reasoning and time." },
  observability: { name: "Observability", title: "Observability & Monitoring", intro: "Servers for error tracking, dashboards, logs and code quality." },
  security: { name: "Security", title: "Security", intro: "Servers for identity, access and security tooling." },
  "smart-home": { name: "Smart home", title: "Smart Home", intro: "Servers that let assistants control and query smart-home systems." },
  finance: { name: "Finance", title: "Finance", intro: "Servers for financial data and trading platforms." },
};

const SERVERS = (data as McpServer[]).slice().sort((a, b) => a.name.localeCompare(b.name));

export const mcpServers = () => SERVERS;
export const mcpServer = (slug: string) => SERVERS.find((s) => s.slug === slug);
export const mcpByCategory = (c: McpCategorySlug) => SERVERS.filter((s) => s.category === c);
export const mcpForApp = (appSlug: string) => SERVERS.find((s) => s.appSlug === appSlug);

/** Categories with at least this many servers get their own indexable page. */
export const MIN_CATEGORY_SERVERS = 2;
export const mcpCategoriesInUse = () =>
  (Object.keys(MCP_CATEGORIES) as McpCategorySlug[])
    .map((slug) => ({ slug, ...MCP_CATEGORIES[slug], count: mcpByCategory(slug).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

/** Same category first, then official servers, excluding the current one. */
export function relatedMcp(server: McpServer, n = 6) {
  return SERVERS.filter((s) => s.slug !== server.slug)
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
