import { mcpServerCard } from "@/lib/mcp-card";

export function GET() {
  return Response.json(mcpServerCard(), {
    headers: {
      "Content-Type": "application/mcp-server-card+json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
