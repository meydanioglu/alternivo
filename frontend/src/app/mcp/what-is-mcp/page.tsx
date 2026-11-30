import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbNavigation, Container } from "@/components/layout/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "What Is an MCP Server? Model Context Protocol Explained",
  description: "What an MCP server is, how the Model Context Protocol works (hosts, clients, servers, tools, resources, prompts), local vs remote servers, and how to start using one.",
  path: "/mcp/what-is-mcp",
  type: "article",
});

const FAQ = [
  { question: "What is an MCP server?", answer: "An MCP server is a program that exposes tools, resources and prompts to AI applications through the Model Context Protocol. The AI app connects to it and can then call those tools, for example to search a codebase, read a file or create a ticket." },
  { question: "Who created the Model Context Protocol?", answer: "Anthropic introduced MCP as an open standard in November 2024. It is now supported by many AI apps and developer tools, and its specification and SDKs are open source." },
  { question: "Is MCP the same as an API?", answer: "No. An MCP server usually wraps an existing API, but it describes its tools in a standard way that any MCP client understands, so one server works across Claude, Cursor, VS Code and other clients without custom integration code." },
  { question: "Are MCP servers safe?", answer: "An MCP server can act with whatever access you give it, so install servers from publishers you trust, prefer official servers, give tokens the smallest scope that works and review tool calls before approving them." },
];

export default function WhatIsMcpPage() {
  return (
    <Container className="py-6">
      <BreadcrumbNavigation items={[{ name: "Home", path: "/" }, { name: "MCP servers", path: "/mcp" }, { name: "What is MCP", path: "/mcp/what-is-mcp" }]} />
      <article className="mt-5 max-w-3xl text-[16px] leading-7 text-foreground/85">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">What Is an MCP Server?</h1>
        <p className="mt-3 text-lg text-foreground/80">
          An MCP server is a small program that gives an AI assistant access to a specific tool or data source, such as GitHub, a Postgres database or a web browser, through the Model Context Protocol (MCP), an open standard for connecting AI apps to external systems.
        </p>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">How MCP works</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li><strong>Host</strong>: the AI application you use, such as Claude Code, Claude Desktop, Cursor or VS Code.</li>
          <li><strong>Client</strong>: the connection inside the host that talks to one server.</li>
          <li><strong>Server</strong>: the program that exposes capabilities to the client.</li>
        </ul>
        <p className="mt-3">A server can offer three kinds of capabilities:</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li><strong>Tools</strong>: actions the model can call, like <code>create_issue</code> or <code>run_query</code>.</li>
          <li><strong>Resources</strong>: data the app can read, like files or database schemas.</li>
          <li><strong>Prompts</strong>: reusable templates the user can invoke.</li>
        </ul>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">Local vs remote MCP servers</h2>
        <p className="mt-2">
          <strong>Local servers</strong> run on your computer and talk to the host over standard input/output (stdio). They are usually started with <code>npx</code>, <code>uvx</code> or Docker and are a good fit for files, git and local databases.
        </p>
        <p className="mt-3">
          <strong>Remote servers</strong> are hosted by the provider and reached over Streamable HTTP (older ones use SSE). You paste a URL, sign in with OAuth and there is nothing to install. Notion, Linear, Sentry, Atlassian and GitHub all offer remote servers.
        </p>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">How to start using an MCP server</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5">
          <li>Pick a server for a tool you already use in the <Link href="/mcp" className="text-accent hover:underline">MCP server directory</Link>.</li>
          <li>Copy the config for your client from the server&apos;s page.</li>
          <li>Restart the client, check the server is connected and ask the assistant to use it.</li>
        </ol>
        <p className="mt-3">Using Claude Code? See <Link href="/mcp/claude-code" className="text-accent hover:underline">how to add MCP servers to Claude Code</Link>.</p>

        <h2 className="mt-10 text-xl font-semibold tracking-tight text-foreground">FAQ</h2>
        <div className="mt-2 divide-y divide-border border-y border-border">
          {FAQ.map((q) => (
            <div key={q.question} className="py-4">
              <h3 className="font-medium text-foreground">{q.question}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/80">{q.answer}</p>
            </div>
          ))}
        </div>
      </article>
      <JsonLd data={faqJsonLd(FAQ)} />
    </Container>
  );
}
