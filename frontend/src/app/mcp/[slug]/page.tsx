import { BadgeCheck, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbNavigation, Container } from "@/components/layout/page-parts";
import { InstallTabs } from "@/components/mcp/install-tabs";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/config/site";
import { MCP_CATEGORIES, MCP_UPDATED, findMcp, loadMcp, mcpConfigs, mcpServers, relatedMcp } from "@/content/mcp";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;
export const generateStaticParams = () => mcpServers().map((s) => ({ slug: s.slug }));

const YEAR = MCP_UPDATED.slice(0, 4);
const TRANSPORT_LABEL = { stdio: "Local (stdio)", http: "Remote (Streamable HTTP)", sse: "Remote (SSE)" } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = findMcp(await loadMcp(), (await params).slug);
  if (!s) return {};
  const remote = s.transports.includes("http") || s.transports.includes("sse");
  return pageMetadata({
    title: `${s.name} MCP Server: Setup, Tools & Config (${YEAR})`,
    description: `${s.official ? "Official" : "Community"} ${s.name} MCP server: ${s.tools.length} tools, ${remote ? "remote and " : ""}local setup for Claude Code, Claude Desktop, Cursor and VS Code. ${s.summary}`,
    path: `/mcp/${s.slug}`,
    type: "article",
  });
}

export default async function McpServerPage({ params }: Props) {
  const all = await loadMcp();
  const s = findMcp(all, (await params).slug);
  if (!s) notFound();
  const cat = MCP_CATEGORIES[s.category];
  const configs = mcpConfigs(s);
  const related = relatedMcp(s, all);
  const crumbs = [{ name: "Home", path: "/" }, { name: "MCP servers", path: "/mcp" }, { name: cat.name, path: `/mcp/category/${s.category}` }, { name: `${s.name} MCP`, path: `/mcp/${s.slug}` }];
  const faq = [
    ...s.faq,
    { question: `How do I add the ${s.name} MCP server to Claude Code?`, answer: configs[0]?.client === "Claude Code" ? `Run this in your terminal: ${configs[0].code}` : `Add it to your client's MCP configuration using the setup shown on this page.` },
  ];

  return (
    <Container className="py-6">
      <BreadcrumbNavigation items={crumbs} />
      <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,46rem)_17rem] lg:justify-between">
        <article className="min-w-0">
          <p className="eyebrow">{cat.name} · MCP server</p>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {s.name} MCP Server
            {s.official && (
              <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                <BadgeCheck className="size-3.5" aria-hidden="true" /> Official
              </span>
            )}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-foreground/80">{s.summary}</p>

          <div className="mt-6 flex flex-col gap-3 text-[16px] leading-7 text-foreground/85">
            {s.description.map((p) => <p key={p}>{p}</p>)}
          </div>

          <section id="install" className="anchor-section mt-10">
            <h2 className="mb-1 text-xl font-semibold tracking-tight">How to install the {s.name} MCP server</h2>
            <p className="mb-4 text-sm text-muted">
              {s.requirements.length > 0 ? `Requirements: ${s.requirements.join(", ")}.` : "Pick your client and copy the configuration."} Restart the client after editing its config file.
            </p>
            <InstallTabs configs={configs} />
            {configs.length === 0 && (
              <p className="text-sm text-muted">Setup depends on your environment; follow the official instructions linked on this page.</p>
            )}
          </section>

          {s.tools.length > 0 && (
            <section id="tools" className="anchor-section mt-10">
              <h2 className="mb-3 text-xl font-semibold tracking-tight">{s.name} MCP tools</h2>
              <div className="overflow-hidden rounded-[10px] border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-secondary text-xs text-muted">
                    <tr><th className="px-4 py-2 font-medium">Tool</th><th className="px-4 py-2 font-medium">What it does</th></tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {s.tools.map((t) => (
                      <tr key={t.name}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[13px]">{t.name}</td>
                        <td className="px-4 py-2.5 text-foreground/80">{t.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section id="faq" className="anchor-section mt-10">
            <h2 className="mb-2 text-xl font-semibold tracking-tight">{s.name} MCP server FAQ</h2>
            <div className="divide-y divide-border border-y border-border">
              {faq.map((q) => (
                <div key={q.question} className="py-4">
                  <h3 className="font-medium">{q.question}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/80">{q.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {related.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-xl font-semibold tracking-tight">Similar MCP servers</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/mcp/${r.slug}`} className="block h-full rounded-[10px] border border-border bg-surface p-3 hover:border-foreground/20">
                      <span className="block font-medium">{r.name} MCP Server</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{r.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <section aria-labelledby="facts" className="rounded-[10px] border border-border bg-surface">
            <h2 id="facts" className="border-b border-border px-4 py-3 text-sm font-semibold">Server facts</h2>
            <dl className="divide-y divide-border text-sm">
              <Fact label="Publisher">{s.publisher}</Fact>
              <Fact label="Status">{s.official ? "Official" : "Community"}</Fact>
              <Fact label="Transport">{s.transports.map((t) => TRANSPORT_LABEL[t]).join(", ") || "—"}</Fact>
              <Fact label="Auth">{s.auth}</Fact>
              <Fact label="Tools">{s.tools.length > 0 ? `${s.tools.length} listed` : "—"}</Fact>
              {s.license && <Fact label="License">{s.license}</Fact>}
              <Fact label="Category"><Link href={`/mcp/category/${s.category}`} className="hover:underline">{cat.name}</Link></Fact>
            </dl>
            <div className="flex flex-col gap-2 border-t border-border p-4 text-sm">
              {s.repo && <Out href={s.repo}>Source code</Out>}
              {s.docs && <Out href={s.docs}>Official docs</Out>}
              {s.appSlug && <Link href={`/software/${s.appSlug}`} className="text-accent hover:underline">{s.name} on Alternivo →</Link>}
              {s.appSlug && <Link href={`/software/${s.appSlug}/alternatives`} className="text-accent hover:underline">{s.name} alternatives →</Link>}
            </div>
            <p className="border-t border-border px-4 py-3 text-xs text-muted">Checked against the README and docs on {new Date(MCP_UPDATED).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.</p>
          </section>
        </aside>
      </div>

      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: `${s.name} MCP Server`,
        description: s.summary,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Windows, macOS, Linux",
        url: absoluteUrl(`/mcp/${s.slug}`),
        ...(s.repo ? { codeRepository: s.repo, sameAs: [s.repo] } : {}),
        ...(s.license ? { license: s.license } : {}),
        author: { "@type": "Organization", name: s.publisher },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      }} />
      <JsonLd data={faqJsonLd(faq)} />
    </Container>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-accent hover:underline">
      {children} <ExternalLink className="size-3.5" aria-hidden="true" />
    </a>
  );
}
