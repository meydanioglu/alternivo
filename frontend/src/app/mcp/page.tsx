import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbNavigation, Container } from "@/components/layout/page-parts";
import { McpServerGrid } from "@/components/mcp/server-list";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/config/site";
import { MCP_UPDATED, loadMcp, mcpCategoriesInUse } from "@/content/mcp";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

const YEAR = MCP_UPDATED.slice(0, 4);
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const count = (await loadMcp()).length;
  return pageMetadata({
  title: `MCP Server Directory: ${count} Model Context Protocol Servers (${YEAR})`,
  description: `Browse ${count} MCP servers for Claude, Cursor and VS Code, from GitHub, Notion and Figma to Postgres and Playwright. Setup commands, tools and official status for each.`,
  path: "/mcp",
  });
}

const FAQ = [
  { question: "What is an MCP server?", answer: "An MCP server is a small program that exposes tools, data or prompts to an AI assistant through the Model Context Protocol, an open standard. Once connected, the assistant can call the server's tools, for example to open a GitHub issue or query a database." },
  { question: "Which apps can use MCP servers?", answer: "MCP clients include Claude Code, Claude Desktop, Cursor and VS Code, among others. Each server page here shows the configuration for these clients." },
  { question: "What is the difference between local and remote MCP servers?", answer: "A local server runs on your machine and talks to the client over stdio, usually started with npx, uvx or Docker. A remote server is hosted by the provider and reached over HTTP, often with OAuth sign-in, so there is nothing to install." },
  { question: "What does “official” mean in this directory?", answer: "Official servers are maintained by the company behind the product, or are reference servers from the Model Context Protocol project. Community servers are maintained by independent developers." },
];

export default async function McpIndexPage() {
  const servers = await loadMcp();
  const cats = mcpCategoriesInUse(servers);
  const official = servers.filter((s) => s.official);
  return (
    <Container className="py-6">
      <BreadcrumbNavigation items={[{ name: "Home", path: "/" }, { name: "MCP servers", path: "/mcp" }]} />
      <header className="mb-8 mt-5 max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">MCP Server Directory</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-foreground/80">
          {servers.length} Model Context Protocol servers that connect AI assistants to the tools you already use, {official.length} of them official.
          Each page lists the server&apos;s tools, how it authenticates and a ready-to-copy setup for Claude Code, Claude Desktop, Cursor and VS Code, checked against its README.
        </p>
        <p className="mt-3 text-sm text-muted">
          New to MCP? Read <Link href="/mcp/what-is-mcp" className="text-accent hover:underline">what an MCP server is</Link> or see the <Link href="/mcp/claude-code" className="text-accent hover:underline">best MCP servers for Claude Code</Link>.
        </p>
      </header>

      <nav aria-label="MCP categories" className="mb-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <Link key={c.slug} href={`/mcp/category/${c.slug}`} className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm hover:border-foreground/20">
            {c.name} <span className="text-muted">{c.count}</span>
          </Link>
        ))}
      </nav>

      {cats.map((c) => (
        <section key={c.slug} className="mb-10">
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight">{c.name} MCP servers</h2>
            <Link href={`/mcp/category/${c.slug}`} className="text-sm text-muted hover:text-foreground">All {c.count} →</Link>
          </div>
          <McpServerGrid servers={servers.filter((s) => s.category === c.slug).slice(0, 6)} showCategory={false} />
        </section>
      ))}

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-2 text-xl font-semibold tracking-tight">MCP servers: common questions</h2>
        <div className="divide-y divide-border border-y border-border">
          {FAQ.map((q) => (
            <div key={q.question} className="py-4">
              <h3 className="font-medium">{q.question}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/80">{q.answer}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          Built an MCP server? <Link href="/submit/mcp" className="text-accent hover:underline">List it in the directory</Link>.
        </p>
      </section>

      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "MCP Server Directory",
        numberOfItems: servers.length,
        itemListElement: servers.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/mcp/${s.slug}`), name: `${s.name} MCP Server` })),
      }} />
      <JsonLd data={faqJsonLd(FAQ)} />
    </Container>
  );
}
