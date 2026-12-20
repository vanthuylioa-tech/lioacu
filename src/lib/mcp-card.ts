import { site } from "@/content/site";

export const mcpProtocolVersions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
export const mcpServerInfo = { name: "com.lioacu/catalog", title: "LIOA Cũ – kho máy và bảng giá", version: "1.0.0" };

/**
 * MCP Server Card (experimental-ext-server-card, SEP-2127). Phục vụ ở /mcp/server-card và
 * /.well-known/mcp/server-card.json. `endpoint`, `transport`, `capabilities` là thêm cho các máy
 * quét theo bản nháp cũ (SEP-1649); bản mới đọc `remotes`.
 */
export function mcpServerCard() {
  const endpoint = `${site.url}/mcp`;
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: mcpServerInfo.name,
    title: mcpServerInfo.title,
    description: "Tìm ổn áp, biến áp LIOA cũ và mới tồn kho, xem giá (VND), thông số và cửa hàng.",
    version: mcpServerInfo.version,
    websiteUrl: site.url,
    icons: [{ src: `${site.url}/icon.png`, mimeType: "image/png" }],
    remotes: [{ type: "streamable-http", url: endpoint, supportedProtocolVersions: mcpProtocolVersions }],
    endpoint,
    transport: { type: "streamable-http", endpoint },
    protocolVersion: mcpProtocolVersions[0],
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
  };
}
