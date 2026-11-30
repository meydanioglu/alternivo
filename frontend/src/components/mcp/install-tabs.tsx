"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cx } from "@/components/ui/styles";

type Config = { client: string; file: string; code: string; lang: "bash" | "json" };

/** Per-client install snippets with a copy button. All snippets are rendered in the HTML for crawlers; tabs only toggle visibility. */
export function InstallTabs({ configs }: { configs: Config[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  if (configs.length === 0) return null;
  return (
    <div className="overflow-hidden rounded-[10px] border border-border bg-surface">
      <div className="flex flex-wrap gap-1 border-b border-border p-1.5" role="tablist" aria-label="MCP client">
        {configs.map((c, i) => (
          <button
            key={c.client}
            type="button"
            role="tab"
            aria-selected={active === i}
            onClick={() => { setActive(i); setCopied(false); }}
            className={cx("rounded-md px-3 py-1.5 text-sm", active === i ? "bg-surface-secondary font-medium text-foreground" : "text-muted hover:text-foreground")}
          >
            {c.client}
          </button>
        ))}
      </div>
      {configs.map((c, i) => (
        <div key={c.client} role="tabpanel" hidden={active !== i} className="relative">
          <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted">
            <span className="font-mono">{c.file}</span>
            <button
              type="button"
              onClick={async () => { await navigator.clipboard.writeText(c.code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-surface-secondary hover:text-foreground"
            >
              {copied && active === i ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied && active === i ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto px-4 pb-4 pt-2 text-[13px] leading-relaxed"><code>{c.code}</code></pre>
        </div>
      ))}
    </div>
  );
}
