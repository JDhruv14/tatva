import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Simple in-memory store for rate limiting
// Note: In a production Vercel/Serverless environment, this map is per-lambda instance.
// For robust global rate limiting, use Redis (e.g., Upstash).
const rateLimit = new Map<string, { count: number; lastReset: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute
const CLEANUP_INTERVAL = 30 * 1000; // 30 seconds
const MAX_TRACKED_IPS = 10_000; // hard cap to avoid unbounded growth

let lastCleanupAt = 0;

const getClientIp = (request: NextRequest): string => {
    const directIp = (request as NextRequest & { ip?: string }).ip?.trim();
    if (directIp) return directIp;

    const forwardedFor = request.headers.get("x-forwarded-for");
    if (forwardedFor) {
        const firstForwarded = forwardedFor.split(",")[0]?.trim();
        if (firstForwarded) return firstForwarded;
    }

    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;

    return "127.0.0.1";
};

const cleanupRateLimitStore = (now: number) => {
    if (now - lastCleanupAt < CLEANUP_INTERVAL && rateLimit.size < MAX_TRACKED_IPS) {
        return;
    }

    for (const [ip, record] of rateLimit) {
        if (now - record.lastReset > RATE_LIMIT_WINDOW) {
            rateLimit.delete(ip);
        }
    }

    // Keep memory bounded even under high-cardinality traffic.
    while (rateLimit.size > MAX_TRACKED_IPS) {
        const oldestIp = rateLimit.keys().next().value;
        if (!oldestIp) break;
        rateLimit.delete(oldestIp);
    }

    lastCleanupAt = now;
};

// Next.js 16+ convention: 'proxy' instead of 'middleware'
export function proxy(request: NextRequest) {
    const now = Date.now();
    cleanupRateLimitStore(now);

    const ip = getClientIp(request);

    let record = rateLimit.get(ip);

    if (!record || (now - record.lastReset > RATE_LIMIT_WINDOW)) {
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
    matcher: [
        // Apply to all routes except api, _next, static assets
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
