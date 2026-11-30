import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbNavigation, Container } from "@/components/layout/page-parts";
import { McpServerGrid } from "@/components/mcp/server-list";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/config/site";
import { MCP_CATEGORIES, MCP_UPDATED, MIN_CATEGORY_SERVERS, type McpCategorySlug, loadMcp, mcpByCategory, mcpCategoriesInUse } from "@/content/mcp";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ category: string }> };

export const revalidate = 300;
export const generateStaticParams = () => mcpCategoriesInUse().map((c) => ({ category: c.slug }));

const YEAR = MCP_UPDATED.slice(0, 4);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).category as McpCategorySlug;
  const cat = MCP_CATEGORIES[slug];
  if (!cat) return {};
  const servers = mcpByCategory(slug, await loadMcp());
  if (servers.length === 0) return {};
  const names = servers.slice(0, 3).map((s) => s.name).join(", ");
  return pageMetadata({
    title: `${servers.length} Best ${cat.title} MCP Servers (${YEAR})`,
    description: `${cat.intro} Compare ${servers.length} servers including ${names}, with setup for Claude Code, Cursor and VS Code.`,
    path: `/mcp/category/${slug}`,
    noindex: servers.length < MIN_CATEGORY_SERVERS,
  });
}

export default async function McpCategoryPage({ params }: Props) {
  const slug = (await params).category as McpCategorySlug;
  const cat = MCP_CATEGORIES[slug];
  if (!cat) notFound();
  const all = await loadMcp();
  const servers = mcpByCategory(slug, all).sort((a, b) => Number(b.official) - Number(a.official) || b.tools.length - a.tools.length);
  if (servers.length === 0) notFound();
  const others = mcpCategoriesInUse(all).filter((c) => c.slug !== slug);
  return (
    <Container className="py-6">
      <BreadcrumbNavigation items={[{ name: "Home", path: "/" }, { name: "MCP servers", path: "/mcp" }, { name: cat.name, path: `/mcp/category/${slug}` }]} />
      <header className="mb-8 mt-5 max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Best {cat.title} MCP Servers</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-foreground/80">{cat.intro} Official servers are listed first.</p>
      </header>
      <McpServerGrid servers={servers} showCategory={false} />
      <nav aria-label="Other MCP categories" className="mt-12">
        <h2 className="mb-3 text-base font-semibold">More MCP categories</h2>
        <div className="flex flex-wrap gap-2">
          {others.map((c) => (
            <Link key={c.slug} href={`/mcp/category/${c.slug}`} className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm hover:border-foreground/20">
              {c.name} <span className="text-muted">{c.count}</span>
            </Link>
          ))}
        </div>
      </nav>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${cat.title} MCP servers`,
        itemListElement: servers.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/mcp/${s.slug}`), name: `${s.name} MCP Server` })),
      }} />
    </Container>
  );
}
