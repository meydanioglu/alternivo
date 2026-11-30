import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfirmEmailNotice } from "@/components/account/confirm-email-notice";
import { Container } from "@/components/layout/page-parts";
import { SubmitForm } from "@/components/submit/submit-form";
import { api } from "@/lib/api/client";
import type { Category } from "@/lib/api/types";
import { billingConfig, formatPrice, pricing } from "@/lib/auth/integrations";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "List your MCP server", robots: { index: false } };

const flatten = (items: Category[], prefix = ""): { slug: string; name: string }[] =>
  items.flatMap((c) => [{ slug: c.slug, name: prefix + c.name }, ...flatten(c.children ?? [], `${prefix}${c.name} › `)]);

export default async function NewMcpSubmissionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/submit/mcp");
  if (!user.emailConfirmed) {
    return (
      <Container className="max-w-3xl py-8">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">List your MCP server</h1>
        <ConfirmEmailNotice email={user.email} />
      </Container>
    );
  }
  const [categories, platforms, billing, prices] = await Promise.all([api.categories(), api.platforms(), billingConfig(), pricing()]);
  const fast = prices.plans.find((p) => p.key === "fastReview");

  return (
    <Container className="max-w-3xl py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">List your MCP server</h1>
      <p className="mt-2 text-sm text-muted">
        One-time listing fee · reviewed and approved by our team before it goes live
      </p>
      <p className="mb-8 mt-3 text-muted">
        Approved servers get their own page in the <a href="/mcp" className="text-accent hover:underline">MCP directory</a> with setup for Claude Code, Claude Desktop, Cursor and VS Code, plus a product page with a followed link.
      </p>
      <SubmitForm
        categories={flatten(categories).sort((a, b) => a.name.localeCompare(b.name))}
        platforms={platforms.map((p) => ({ value: p.slug, label: p.name }))}
        fastReviewAvailable={billing.enabled && billing.plans.includes("fastReview")}
        fastReviewPrice={fast ? formatPrice(fast.priceCents, prices.currency) : "$5"}
        mcp
      />
    </Container>
  );
}
