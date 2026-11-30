import { CheckboxGroup, Field, Select, TextArea, TextInput } from "@/components/forms/form-kit";
import { MCP_CATEGORIES, type McpCategorySlug } from "@/content/mcp/categories";

const TRANSPORTS = [
  { value: "stdio", label: "Local (stdio)" },
  { value: "http", label: "Remote (Streamable HTTP)" },
  { value: "sse", label: "Remote (SSE)" },
];

/** Extra fields for an MCP server listing; read by submitProductAction when kind=mcp. */
export function McpFields({ errors: e }: { errors: Record<string, string> }) {
  return (
    <>
      <input type="hidden" name="kind" value="mcp" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="MCP category" name="mcpCategory" error={e.mcpCategory}>
          <Select name="mcpCategory" defaultValue="">
            <option value="">Choose a category…</option>
            {(Object.keys(MCP_CATEGORIES) as McpCategorySlug[]).map((c) => (
              <option key={c} value={c}>{MCP_CATEGORIES[c].name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Source code" name="mcpRepo" optional error={e.mcpRepo}>
          <TextInput name="mcpRepo" type="url" placeholder="https://github.com/…" error={e.mcpRepo} />
        </Field>
        <Field label="Docs" name="mcpDocs" optional error={e.mcpDocs}>
          <TextInput name="mcpDocs" type="url" placeholder="https://" error={e.mcpDocs} />
        </Field>
        <Field label="Remote server URL" name="mcpRemote" optional error={e.mcpRemote} hint="For hosted servers, e.g. https://mcp.example.com/mcp">
          <TextInput name="mcpRemote" type="url" placeholder="https://" error={e.mcpRemote} />
        </Field>
      </div>
      <CheckboxGroup name="mcpTransports" legend="Transport" options={TRANSPORTS} />
      <Field label="Authentication" name="mcpAuth" optional hint="e.g. OAuth, API key in API_KEY, none">
        <TextInput name="mcpAuth" maxLength={200} />
      </Field>
      <Field label="Claude Code command" name="mcpClaudeCode" optional error={e.mcpClaudeCode} hint="e.g. claude mcp add myserver -- npx -y my-mcp-server">
        <TextInput name="mcpClaudeCode" maxLength={500} className="font-mono" error={e.mcpClaudeCode} />
      </Field>
      <Field label="Local config (JSON)" name="mcpJson" optional error={e.mcpJson} hint='The mcpServers block for Claude Desktop / Cursor, e.g. {"mcpServers":{"myserver":{"command":"npx","args":["-y","my-mcp-server"]}}}'>
        <TextArea name="mcpJson" rows={5} maxLength={4000} className="font-mono text-sm" error={e.mcpJson} />
      </Field>
      <Field label="Tools" name="mcpTools" error={e.mcpTools} hint="One per line as name: what it does. At least one.">
        <TextArea name="mcpTools" rows={6} maxLength={8000} className="font-mono text-sm" placeholder={"search_docs: Searches the documentation\ncreate_item: Creates a new item"} error={e.mcpTools} />
      </Field>
    </>
  );
}
