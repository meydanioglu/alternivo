export type McpTransport = "stdio" | "http" | "sse";

export type McpCategorySlug =
  | "developer-tools"
  | "databases"
  | "cloud-devops"
  | "browser-automation"
  | "productivity"
  | "design"
  | "data-analytics"
  | "search-web"
  | "communication"
  | "crm-sales"
  | "payments-commerce"
  | "ai-memory"
  | "observability"
  | "security"
  | "smart-home"
  | "finance";

export interface McpServer {
  slug: string;
  /** Product name without "MCP Server". */
  name: string;
  publisher: string;
  /** Maintained by the product's own company, or a reference server of the MCP project. */
  official: boolean;
  category: McpCategorySlug;
  summary: string;
  description: string[];
  repo: string | null;
  docs: string | null;
  remoteUrl: string | null;
  transports: McpTransport[];
  auth: string;
  install: {
    claudeCode?: string;
    json?: { mcpServers: Record<string, { command?: string; args?: string[]; env?: Record<string, string>; url?: string }> };
    remote?: string;
  };
  tools: { name: string; description: string }[];
  requirements: string[];
  license: string | null;
  /** alternivo.com/software/<appSlug> when the product has a listing. */
  appSlug: string | null;
  faq: { question: string; answer: string }[];
}
