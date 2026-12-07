// Fast in-memory TTL cache with bounded size (works in Node, Vercel, Cloudflare Workers)
const store = new Map();
const MAX_ENTRIES = 500;

export function getCached(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        store.delete(key);
        return null;
    }
    return entry.value;
}

export function setCached(key, value, ttlMs) {
    if (store.size >= MAX_ENTRIES) {
        const firstKey = store.keys().next().value;
        if (firstKey !== undefined) store.delete(firstKey);
    }
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function clearCacheByPrefix(prefix) {
    for (const key of store.keys()) {
        if (key.startsWith(prefix)) store.delete(key);
    }
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            ...extraHeaders,
        },
    });
}

export function cacheHeaders(browserSeconds, edgeSeconds = browserSeconds) {
    return {
        'Cache-Control': `public, max-age=${browserSeconds}, s-maxage=${edgeSeconds}, stale-while-revalidate=${edgeSeconds}`,
    };
}
