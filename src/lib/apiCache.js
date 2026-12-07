'use client';

// Fast client-side request cache + in-flight deduplication (memory + sessionStorage)
import axios from 'axios';

const memoryCache = new Map();
const inflight = new Map();

export async function cachedGet(url, { ttlMs = 3600_000, persist = true } = {}) {
    const now = Date.now();
    const canPersist = persist && typeof window !== 'undefined';

    const mem = memoryCache.get(url);
    if (mem && now < mem.expiresAt) {
        return mem.data;
    }

    if (canPersist) {
        try {
            const raw = sessionStorage.getItem(`firdws_cache:${url}`);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (now < parsed.expiresAt) {
                    memoryCache.set(url, parsed);
                    return parsed.data;
                }
            }
        } catch {
            // sessionStorage unavailable or full
        }
    }

    if (inflight.has(url)) {
        return inflight.get(url);
    }

    const promise = axios
        .get(url)
        .then((res) => {
            const entry = { data: res.data, expiresAt: Date.now() + ttlMs };
            memoryCache.set(url, entry);
            if (canPersist) {
                try {
                    sessionStorage.setItem(`firdws_cache:${url}`, JSON.stringify(entry));
                } catch {
                    // ignore quota exceeded
                }
            }
            return res.data;
        })
        .finally(() => {
            inflight.delete(url);
        });

    inflight.set(url, promise);
    return promise;
}
