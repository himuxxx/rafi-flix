// language: TypeScript, file: lib/redis.ts
import { Redis } from "@upstash/redis";

let _client: Redis | null = null;

function client(): Redis {
  if (!_client) _client = Redis.fromEnv();
  return _client;
}

export const redis = new Proxy({} as Redis, {
  get(_t, prop) {
    const c = client() as any;
    const v = c[prop];
    return typeof v === "function" ? v.bind(c) : v;
  },
});
