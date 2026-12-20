import { site } from "@/content/site";

/** AI Catalog (/.well-known/ai-catalog.json): chỉ tới MCP Server Card của web */
export function GET() {
  return Response.json(
    {
      specVersion: "1.0",
      entries: [
        {
          identifier: `urn:air:${new URL(site.url).host}:mcp:catalog`,
          type: "application/mcp-server-card+json",
          url: `${site.url}/mcp/server-card`,
        },
      ],
    },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } },
  );
}
