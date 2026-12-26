import type { NextConfig } from "next";
import { DEVICE_SIZES, SMALL_SIZES } from "./src/lib/image-sizes";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Luôn đặt title, description, canonical trong <head> (không stream xuống body), kể cả với
  // trợ lý AI và máy quét lạ mà Next không nhận ra là bot
  htmlLimitedBots: /.*/,
  // Nội dung chữ cố định (chính sách, giới thiệu…) chỉ đổi khi deploy: dùng làm lastmod trong sitemap
  env: { BUILD_TIME: new Date().toISOString() },
  // src/proxy.ts xử lý dấu "/" cuối cùng lúc với chuyển hướng URL cũ
  skipTrailingSlashRedirect: true,
  // mysql.ts đọc file này lúc chạy; khai báo để bản build standalone (Hostinger) chép theo
  outputFileTracingIncludes: { "/**": ["./db/schema.sql"] },
  // Ba web chung 1,5GB RAM trên Hostinger: trang đã dựng đọc từ ổ đĩa, không giữ bản sao trong RAM
  cacheMaxMemorySize: 0,
  experimental: {
    // Chỉ nạp mã của trang khi có người mở, để máy chủ khởi động nhẹ
    preloadEntriesOnStart: false,
    // Máy build Hostinger chặn kết nối 127.0.0.1, nên Turbopack không chạy PostCSS trong tiến trình con
    // được (ECONNREFUSED); chạy trong worker thread thì không cần mở cổng. Node 24.13.1 trở lên
    // Next tự quay về tiến trình con.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  // Ảnh do /media/…?w= tự nén và giữ trên ổ đĩa (src/server/image-variants.ts)
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", deviceSizes: DEVICE_SIZES, imageSizes: SMALL_SIZES },
  async rewrites() {
    return [
      { source: "/.well-known/mcp/server-card.json", destination: "/mcp/server-card" },
      { source: "/.well-known/mcp.json", destination: "/mcp/server-card" },
      { source: "/.well-known/ai-catalog.json", destination: "/mcp/ai-catalog" },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
