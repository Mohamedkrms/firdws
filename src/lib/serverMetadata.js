/**
 * Server-only helpers for fetching real titles/descriptions for dynamic routes
 * from storage (MongoDB Atlas when configured, in-memory otherwise).
 *
 * Each helper is defensive: if storage is unavailable or the document is not
 * found, it returns `null` so callers can fall back to a generic title.
 */
import { getStorage } from '../../backend/nodeStorage.mjs';

export async function getUlamaMetadata(slugOrId) {
    try {
        const storage = await getStorage();
        const u = await storage.getUlama(slugOrId);
        if (u) {
            return {
                name: u.name || '',
                description: u.description || u.bio || '',
                image: u.image || '',
            };
        }
    } catch {
        // Storage unavailable; caller falls back.
    }
    return null;
}

export async function getPostMetadata(idOrSlug) {
    try {
        const storage = await getStorage();
        const p = await storage.getPost(idOrSlug);
        if (p) {
            const plain = (p.content || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
            return {
                title: p.title || '',
                description: plain.slice(0, 160),
                image: p.imageUrl || '',
            };
        }
    } catch {
        // Storage unavailable; caller falls back.
    }
    return null;
}
