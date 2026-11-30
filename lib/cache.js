// Note: in-memory cache resets when a serverless instance restarts.
// For persistent caching, replace with Upstash Redis or Vercel KV.
const store = new Map();

export function cacheGet(key) {
  const item = store.get(key);
  if (!item) return null;
  if (Date.now() > item.expires) {
    store.delete(key);
    return null;
  }
  return item.value;
}

export function cacheSet(key, value, ttlMs) {
  store.set(key, { value, expires: Date.now() + ttlMs });
}
