import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { application } from "@/config/application";

const memory = new Map<string, { count: number; reset: number }>();

export async function allowVerification(identifier: string) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(application.publicRateLimit.requests, `${application.publicRateLimit.windowSeconds} s`),
      prefix: "verify",
      analytics: false,
    });
    return (await limiter.limit(identifier)).success;
  }
  const now = Date.now();
  const current = memory.get(identifier);
  if (!current || current.reset < now) {
    memory.set(identifier, { count: 1, reset: now + application.publicRateLimit.windowSeconds * 1000 });
    return true;
  }
  current.count += 1;
  return current.count <= application.publicRateLimit.requests;
}
