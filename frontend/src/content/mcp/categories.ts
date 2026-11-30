import type { McpCategorySlug } from "./types";

export type { McpCategorySlug } from "./types";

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
