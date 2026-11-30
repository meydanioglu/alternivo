import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbNavigation, Container } from "@/components/layout/page-parts";
import { McpServerGrid } from "@/components/mcp/server-list";
import { JsonLd } from "@/components/seo/json-ld";
import { MCP_UPDATED, mcpServer } from "@/content/mcp";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

const YEAR = MCP_UPDATED.slice(0, 4);
const PICKS = ["github", "context7", "playwright", "sequential-thinking", "figma", "notion", "sentry", "postgres", "linear", "supabase", "chrome-devtools", "fetch"];

export const metadata: Metadata = pageMetadata({
  title: `Best MCP Servers for Claude Code (${YEAR}) + How to Add Them`,
  description: "How to add an MCP server to Claude Code with claude mcp add, local vs project vs user scope, .mcp.json, and the best MCP servers for coding with Claude Code.",
  path: "/mcp/claude-code",
  type: "article",
});

const FAQ = [
  { question: "How do I add an MCP server to Claude Code?", answer: "Run claude mcp add in your terminal. For a local server: claude mcp add <name> -- <command> [args]. For a remote server: claude mcp add --transport http <name> <url>. Then run /mcp inside Claude Code to check the connection or sign in." },
  { question: "Where does Claude Code store MCP servers?", answer: "Local and user scoped servers are stored in your Claude Code user configuration. Project scoped servers are written to a .mcp.json file in the project root, which you can commit so your team gets the same servers." },
  { question: "How do I list or remove MCP servers in Claude Code?", answer: "Use claude mcp list to see configured servers, claude mcp get <name> for details and claude mcp remove <name> to delete one." },
  { question: "Can I pass API keys to an MCP server in Claude Code?", answer: "Yes. Add environment variables with -e, for example claude mcp add -e API_KEY=your-key <name> -- <command>. Remote servers usually use OAuth instead, which you complete from the /mcp menu." },
];

export default function ClaudeCodeMcpPage() {
  const picks = PICKS.map(mcpServer).filter((s): s is NonNullable<typeof s> => Boolean(s));
  return (
    <Container className="py-6">
      <BreadcrumbNavigation items={[{ name: "Home", path: "/" }, { name: "MCP servers", path: "/mcp" }, { name: "Claude Code", path: "/mcp/claude-code" }]} />
      <article className="mt-5 max-w-3xl text-[16px] leading-7 text-foreground/85">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Best MCP Servers for Claude Code</h1>
        <p className="mt-3 text-lg text-foreground/80">
          Claude Code can connect to any Model Context Protocol server, giving it live access to your repos, docs, browser, database and issue tracker. Here is how to add one, and the servers worth adding first.
        </p>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">How to add an MCP server to Claude Code</h2>
        <p className="mt-2">Local servers run on your machine. Everything after <code>--</code> is the command that starts the server:</p>
        <Code>{`claude mcp add playwright -- npx @playwright/mcp@latest`}</Code>
        <p className="mt-4">Remote servers are hosted by the provider and use HTTP:</p>
        <Code>{`claude mcp add --transport http notion https://mcp.notion.com/mcp`}</Code>
        <p className="mt-4">Pass secrets as environment variables with <code>-e</code>:</p>
        <Code>{`claude mcp add -e API_KEY=your-key my-server -- npx -y my-mcp-server`}</Code>
        <p className="mt-4">Then open Claude Code and type <code>/mcp</code> to see each server&apos;s status and complete any OAuth sign-in.</p>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">Local, project and user scope</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li><strong>local</strong> (default): only you, only in the current project.</li>
          <li><strong>project</strong> (<code>--scope project</code>): saved to <code>.mcp.json</code> in the repo so teammates get the same servers.</li>
          <li><strong>user</strong> (<code>--scope user</code>): available to you in every project.</li>
        </ul>
        <p className="mt-3">A project <code>.mcp.json</code> looks like this:</p>
        <Code>{`{
  "mcpServers": {
    "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] }
  }
}`}</Code>
        <p className="mt-4">Manage servers with <code>claude mcp list</code>, <code>claude mcp get &lt;name&gt;</code> and <code>claude mcp remove &lt;name&gt;</code>.</p>
      </article>

      {picks.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-1 text-xl font-semibold tracking-tight">Best MCP servers for Claude Code</h2>
          <p className="mb-4 max-w-3xl text-sm text-muted">Picked for everyday coding work: source control, up-to-date docs, browser testing, design handoff, errors and data. Each page has the exact Claude Code command.</p>
          <McpServerGrid servers={picks} />
        </section>
      )}

      <section className="mt-12 max-w-3xl">
        <h2 className="mb-2 text-xl font-semibold tracking-tight">FAQ</h2>
        <div className="divide-y divide-border border-y border-border">
          {FAQ.map((q) => (
            <div key={q.question} className="py-4">
              <h3 className="font-medium">{q.question}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/80">{q.answer}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">Browse all servers in the <Link href="/mcp" className="text-accent hover:underline">MCP directory</Link> or read <Link href="/mcp/what-is-mcp" className="text-accent hover:underline">what MCP is</Link>.</p>
      </section>
      <JsonLd data={faqJsonLd(FAQ)} />
    </Container>
  );
}

function Code({ children }: { children: string }) {
  return <pre className="mt-2 overflow-x-auto rounded-[10px] border border-border bg-surface px-4 py-3 text-[13px] leading-relaxed"><code>{children}</code></pre>;
}
