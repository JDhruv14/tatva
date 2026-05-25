import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCanonicalShlokaPath } from "@/lib/shloka-route";

const rateLimit = new Map<string, { count: number; lastReset: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS = 100;
const SEARCH_BOT_PATTERN =
  /googlebot|google-inspectiontool|googleother|bingbot|bingpreview|duckduckbot|slurp|yandexbot|applebot|baiduspider|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot/i;

export function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const host = request.headers.get("host") || "";
  const pathname = nextUrl.pathname;

  if (host.startsWith("www.")) {
    const redirectUrl = new URL(nextUrl.toString());
    redirectUrl.hostname = host.replace(/^www\./, "");
    return NextResponse.redirect(redirectUrl, 308);
  }

  if (pathname !== "/" && pathname.endsWith("/")) {
    const redirectUrl = new URL(nextUrl.toString());
    redirectUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(redirectUrl, 308);
  }

  const canonicalShlokaPath = getCanonicalShlokaPath(pathname);

  if (canonicalShlokaPath) {
    const redirectUrl = new URL(canonicalShlokaPath, nextUrl);
    redirectUrl.search = nextUrl.search;
    return NextResponse.redirect(redirectUrl, 308);
  }

  const userAgent = request.headers.get("user-agent") || "";

  if (SEARCH_BOT_PATTERN.test(userAgent)) {
    return NextResponse.next();
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
  const now = Date.now();

  let record = rateLimit.get(ip);

  if (!record || now - record.lastReset > RATE_LIMIT_WINDOW) {
    record = { count: 1, lastReset: now };
    rateLimit.set(ip, record);
  } else {
    record.count++;
  }

  if (record.count > MAX_REQUESTS) {
    return new NextResponse(
      JSON.stringify({ success: false, message: "Too many requests" }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
