"use client";

import { useEffect } from "react";
import { agentTools } from "@/lib/agent-tool-defs";

/**
 * WebMCP: cho trợ lý AI chạy trong trình duyệt (Chrome, Edge) dùng công cụ của web khi mở trang.
 * Công cụ gọi máy chủ MCP /mcp nên kết quả giống hệt bên đó. Trình duyệt chưa hỗ trợ thì không làm gì.
 */

interface ModelContext {
  registerTool?: (tool: object, options?: { signal?: AbortSignal }) => unknown;
  provideContext?: (context: { tools: object[] }) => unknown;
}

async function callTool(name: string, args: Record<string, unknown>) {
  const response = await fetch("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args ?? {} } }),
  });
  const reply = await response.json();
  if (reply.error) throw new Error(reply.error.message);
  const text = (reply.result?.content ?? []).map((c: { text?: string }) => c.text ?? "").join("\n");
  if (reply.result?.isError) throw new Error(text);
  return text;
}

export function WebMcp() {
  useEffect(() => {
    const contexts = [
      (document as unknown as { modelContext?: ModelContext }).modelContext,
      (navigator as unknown as { modelContext?: ModelContext }).modelContext,
    ].filter((c, i, all): c is ModelContext => Boolean(c) && all.indexOf(c) === i);
    if (contexts.length === 0) return;

    const controller = new AbortController();
    const tools = agentTools.map((t) => ({
      name: t.name,
      title: t.title,
      description: t.description,
      inputSchema: t.inputSchema,
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: (args: Record<string, unknown>) => callTool(t.name, args),
    }));
    for (const context of contexts) {
      try {
        if (context.registerTool) {
          for (const tool of tools) Promise.resolve(context.registerTool(tool, { signal: controller.signal })).catch(() => {});
        } else {
          context.provideContext?.({ tools });
        }
      } catch {
        // Bản thử nghiệm của trình duyệt có thể đổi API; lỗi ở đây không được làm hỏng trang
      }
    }
    return () => controller.abort();
  }, []);
  return null;
}
