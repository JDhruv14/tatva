import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const rateLimit = new Map<string, { count: number; lastReset: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000;
const MAX_REQUESTS = 100;
const SEARCH_BOT_PATTERN =
  /googlebot|google-inspectiontool|googleother|bingbot|bingpreview|duckduckbot|slurp|yandexbot|applebot|baiduspider|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot/i;

export function proxy(request: NextRequest) {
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
