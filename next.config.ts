import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Luôn đặt title, description, canonical trong <head> (không stream xuống body), kể cả với
  // trợ lý AI và máy quét lạ mà Next không nhận ra là bot
  htmlLimitedBots: /.*/,
  // Nội dung chữ cố định (chính sách, giới thiệu…) chỉ đổi khi deploy: dùng làm lastmod trong sitemap
  env: { BUILD_TIME: new Date().toISOString() },
  // src/middleware.ts xử lý dấu "/" cuối cùng lúc với chuyển hướng URL cũ
  skipTrailingSlashRedirect: true,
  // mysql.ts đọc file này lúc chạy; khai báo để bản build standalone (Hostinger) chép theo
  outputFileTracingIncludes: { "/**": ["./db/schema.sql"] },
  images: {
    formats: ["image/avif", "image/webp"],
    // Thêm tên miền kho ảnh (S3, Cloudinary…) vào đây nếu ảnh không nằm trong /public
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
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
