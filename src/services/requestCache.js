const inflightRequests = new Map();
const responseCache = new Map();

export async function runDedupedQuery(key, fetcher, { ttlMs = 15000, forceRefresh = false } = {}) {
  const now = Date.now();

  if (!forceRefresh) {
    const cached = responseCache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    const inflight = inflightRequests.get(key);
    if (inflight) {
      return inflight;
    }
  }

  const promise = (async () => {
    try {
      const data = await fetcher();
      responseCache.set(key, {
        value: data,
        expiresAt: Date.now() + ttlMs,
      });
      return data;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

export function clearQueryCache(prefix = '') {
  if (!prefix) {
    responseCache.clear();
    inflightRequests.clear();
    return;
  }

  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
  for (const key of inflightRequests.keys()) {
    if (key.startsWith(prefix)) inflightRequests.delete(key);
  }
}