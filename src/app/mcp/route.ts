import { mcpProtocolVersions, mcpServerInfo } from "@/lib/mcp-card";
import { isRateLimited } from "@/server/http";
import { agentTools, callAgentTool, ToolInputError } from "@/server/agent-tools";

/**
 * Máy chủ MCP chỉ đọc (Streamable HTTP, không giữ phiên): trợ lý AI gọi để tìm máy, xem giá.
 * Mỗi POST là một (hoặc một lô) thông điệp JSON-RPC, trả lời bằng JSON; không mở luồng SSE.
 */

export const dynamic = "force-dynamic";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version",
};

interface RpcMessage {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const result = (id: RpcMessage["id"], value: unknown) => ({ jsonrpc: "2.0", id, result: value });
const error = (id: RpcMessage["id"], code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });

const instructions =
  "Kho máy của LIOA Cũ (lioacu.com): ổn áp, biến áp LIOA mới tồn kho, siêu lướt, đã qua sử dụng. Giá tính bằng VND. " +
  "Dùng search_products để tìm máy, get_product để xem chi tiết, get_shop_info cho địa chỉ, hotline và chính sách. " +
  "Đặt máy qua hotline 0988 230 699, Zalo hoặc trang web; giá và tồn kho được nhân viên xác nhận khi chốt đơn.";

async function handle(message: RpcMessage) {
  const { id, method, params = {} } = message;
  // Thông báo (không có id) không cần trả lời
  if (id === undefined) return null;
  if (message.jsonrpc !== "2.0" || typeof method !== "string") return error(id ?? null, -32600, "Invalid Request");

  switch (method) {
    case "initialize": {
      const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return result(id, {
        protocolVersion: mcpProtocolVersions.includes(asked) ? asked : mcpProtocolVersions[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: mcpServerInfo,
        instructions,
      });
    }
    case "ping":
      return result(id, {});
    case "tools/list":
      return result(id, { tools: agentTools });
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      if (!agentTools.some((t) => t.name === name)) return error(id, -32602, `Unknown tool: ${name}`);
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      try {
        return result(id, { content: [{ type: "text", text: await callAgentTool(name, args) }], isError: false });
      } catch (e) {
        if (e instanceof ToolInputError) return result(id, { content: [{ type: "text", text: e.message }], isError: true });
        console.error("[mcp]", e);
        return result(id, { content: [{ type: "text", text: "Lỗi máy chủ, thử lại sau." }], isError: true });
      }
    }
    case "resources/list":
      return result(id, { resources: [] });
    case "prompts/list":
      return result(id, { prompts: [] });
    default:
      return error(id, -32601, `Method not found: ${method}`);
  }
}

export async function POST(request: Request) {
  if (isRateLimited(request, "mcp", 300)) {
    return Response.json(error(null, -32000, "Too many requests"), { status: 429, headers: cors });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(error(null, -32700, "Parse error"), { status: 400, headers: cors });
  }
  const batch = Array.isArray(body);
  const messages = (batch ? body : [body]) as RpcMessage[];
  if (messages.length === 0 || messages.length > 20) {
    return Response.json(error(null, -32600, "Invalid Request"), { status: 400, headers: cors });
  }
  const replies = (await Promise.all(messages.map((m) => handle(m ?? {})))).filter((r) => r !== null);
  if (replies.length === 0) return new Response(null, { status: 202, headers: cors });
  const version = request.headers.get("mcp-protocol-version");
  return Response.json(batch ? replies : replies[0], {
    headers: { ...cors, ...(version && { "Mcp-Protocol-Version": version }) },
  });
}

/** Không có luồng SSE từ máy chủ */
export function GET() {
  return new Response("Máy chủ MCP của LIOA Cũ: gửi JSON-RPC bằng POST. Xem /mcp/server-card", {
    status: 405,
    headers: { ...cors, Allow: "POST, OPTIONS" },
  });
}

export function DELETE() {
  return new Response(null, { status: 405, headers: { ...cors, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
