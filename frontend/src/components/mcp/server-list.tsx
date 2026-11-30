import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import type { McpServer } from "@/content/mcp";
import { MCP_CATEGORIES } from "@/content/mcp";

export function McpServerGrid({ servers, showCategory = true }: { servers: McpServer[]; showCategory?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {servers.map((s) => (
        <li key={s.slug}>
          <Link href={`/mcp/${s.slug}`} className="flex h-full flex-col gap-2 rounded-[10px] border border-border bg-surface p-4 transition-colors hover:border-foreground/20">
            <span className="flex items-center gap-2">
              <span className="font-semibold">{s.name} MCP Server</span>
              {s.official && <BadgeCheck className="size-4 shrink-0 text-success" aria-label="Official" />}
            </span>
            <span className="line-clamp-2 text-sm text-foreground/75">{s.summary}</span>
            <span className="mt-auto text-xs text-muted">
              {[showCategory ? MCP_CATEGORIES[s.category].name : null, s.publisher, s.tools.length ? `${s.tools.length} tools` : null].filter(Boolean).join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
