import { NextResponse, type NextRequest } from "next/server";
import { hasMarkdown, prefersMarkdown } from "@/lib/markdown-paths";
import { resolveOldUrl } from "@/lib/redirects";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // www.lioacu.com → lioacu.com, để Google chỉ thấy một địa chỉ
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("www.")) {
    return NextResponse.redirect(`https://${host.slice(4)}${pathname}${search}`, 301);
  }

  const target = resolveOldUrl(pathname);
  if (target) {
    const url = new URL(target, request.url);
    // Giữ gclid, utm_* của quảng cáo còn trỏ về link cũ
    request.nextUrl.searchParams.forEach((value, key) => {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    });
    return NextResponse.redirect(url, 301);
  }

  // Thay cho redirect 308 mặc định của Next, để link cũ có "/" cuối chỉ chuyển hướng một lần
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return NextResponse.redirect(new URL(`/${pathname.replace(/^\/+|\/+$/g, "")}${search}`, request.url), 301);
  }

  // Bản Markdown cho trợ lý AI: /index.md, /bang-gia.md… hoặc gửi kèm Accept: text/markdown
  const mdPath = pathname.endsWith(".md") ? pathname.slice(0, -3) : null;
  if (mdPath !== null && hasMarkdown(mdPath)) {
    return NextResponse.rewrite(new URL(`/md${mdPath === "/index" ? "" : mdPath}`, request.url));
  }
  if (hasMarkdown(pathname)) {
    if (prefersMarkdown(request.headers.get("accept"))) {
      return NextResponse.rewrite(new URL(`/md${pathname === "/" ? "" : pathname}`, request.url));
    }
    const response = NextResponse.next();
    response.headers.set("Vary", "Accept");
    return response;
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next).*)"] };
