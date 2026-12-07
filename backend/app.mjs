// Runtime-agnostic Serverless API Router (Cloudflare Pages Functions, Vercel Serverless, Node.js)
import { getCached, setCached, jsonResponse, cacheHeaders } from './cache.mjs';
import { extractMatn, removeTashkeel, parseTakhrijHTML } from './dorar.mjs';
import { getImageKitAuthParams, uploadToImageKit } from './imagekit.mjs';
import { getQuranChapters, getSurahVerses, searchQuran, getQuranRaw } from './quranSearch.mjs';

const BASE_URL = 'https://firdws.com';

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function isAdminEmail(email, env) {
    return Boolean(env?.ADMIN_EMAIL && email && email === env.ADMIN_EMAIL);
}

async function readJsonBody(request) {
    try {
        return await request.json();
    } catch {
        return {};
    }
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 10000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

async function loadAdhkarCategories(env, requestUrl) {
    if (env?.ASSETS && requestUrl) {
        try {
            const res = await env.ASSETS.fetch(new URL('/data/adhkar.json', requestUrl));
            if (res.ok) return await res.json();
        } catch {
            // fallback below
        }
    }
    try {
        const fsMod = 'node:fs/promises';
        const pathMod = 'node:path';
        const urlMod = 'node:url';
        const fs = await import(/* @vite-ignore */ fsMod);
        const path = await import(/* @vite-ignore */ pathMod);
        const { fileURLToPath } = await import(/* @vite-ignore */ urlMod);
        const dir = path.dirname(fileURLToPath(import.meta.url));
        const candidates = [
            path.resolve(dir, '../server/data/adhkar.json'),
            path.resolve(dir, '../public/data/adhkar.json'),
            path.resolve(process.cwd(), 'server/data/adhkar.json'),
            path.resolve(process.cwd(), 'public/data/adhkar.json'),
        ];
        for (const candidate of candidates) {
            try {
                const raw = await fs.readFile(/*turbopackIgnore: true*/ candidate, 'utf8');
                return JSON.parse(raw);
            } catch {
                // try next candidate
            }
        }
    } catch {
        return [];
    }
    return [];
}

export async function handleRequest(request, env = {}, storage) {
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const segments = pathname.split('/').filter(Boolean);

    try {
        // ─── Root & Health ─────────────────────────────────────────
        if (method === 'GET' && (pathname === '/' || pathname === '/api' || pathname === '/api/health')) {
            return jsonResponse({
                status: 'ok',
                service: 'Firdaws Serverless API',
                storage: storage?.kind || 'none',
            });
        }

        // ─── Dynamic Sitemap ───────────────────────────────────────
        if (method === 'GET' && (pathname === '/sitemap.xml' || pathname === '/api/sitemap.xml')) {
            const cachedXml = getCached('sitemap_xml');
            if (cachedXml) {
                return new Response(cachedXml, {
                    status: 200,
                    headers: {
                        'Content-Type': 'application/xml; charset=utf-8',
                        ...CORS_HEADERS,
                        ...cacheHeaders(3600, 86400),
                    },
                });
            }

            const urls = [];
            const addUrl = (loc, priority = 0.5, changefreq = 'weekly') => {
                urls.push(`<url><loc>${BASE_URL}${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`);
            };

            const staticRoutes = [
                ['', 1.0, 'monthly'], ['/quran', 0.9, 'yearly'], ['/listen', 0.9, 'yearly'],
                ['/sunnah', 0.9, 'yearly'], ['/books', 0.7, 'yearly'], ['/live', 0.7, 'yearly'],
                ['/blog', 0.7, 'yearly'], ['/forum', 0.7, 'yearly'], ['/ulama', 0.7, 'yearly'],
                ['/about', 0.5, 'yearly'], ['/contact', 0.5, 'yearly'], ['/privacy', 0.3, 'yearly'],
                ['/terms', 0.3, 'yearly'], ['/athkar', 0.8, 'yearly'],
            ];
            for (const [loc, prio, freq] of staticRoutes) addUrl(loc, prio, freq);

            const [adhkarData, quranData, sitemapDb] = await Promise.all([
                loadAdhkarCategories(env, request.url),
                getQuranRaw(env, request.url),
                storage ? storage.getSitemapData().catch(() => ({ posts: [], ulama: [] })) : Promise.resolve({ posts: [], ulama: [] }),
            ]);

            for (const cat of adhkarData || []) {
                addUrl(`/athkar/${encodeURIComponent(cat.category)}`, 0.7, 'yearly');
            }
            for (const surah of quranData || []) {
                addUrl(`/surah/${surah.id}`, 0.8, 'yearly');
                for (const verse of surah.verses || []) {
                    addUrl(`/surah/${surah.id}/${verse.id}`, 0.6, 'yearly');
                }
            }

            const sunnahBooks = [
                { id: 'bukhari', sections: 97 }, { id: 'muslim', sections: 56 },
                { id: 'abudawud', sections: 43 }, { id: 'tirmidhi', sections: 50 },
                { id: 'nasai', sections: 51 }, { id: 'ibnmajah', sections: 37 },
            ];
            for (const book of sunnahBooks) {
                addUrl(`/sunnah/${book.id}`, 0.8, 'yearly');
                for (let s = 1; s <= book.sections; s++) addUrl(`/sunnah/${book.id}/${s}`, 0.7, 'yearly');
            }

            for (let id = 1; id <= 166; id++) {
                addUrl(`/listen/${id}`, 0.7, 'yearly');
                for (let s = 1; s <= 114; s++) addUrl(`/listen/${id}/${s}`, 0.6, 'yearly');
            }

            for (const post of sitemapDb.posts || []) {
                addUrl(`/blog/${post.slug || post._id}`, 0.7, 'yearly');
            }
            for (const u of sitemapDb.ulama || []) {
                const scholarSlug = u.slug || u._id;
                addUrl(`/ulama/${scholarSlug}`, 0.7, 'yearly');
                if (u.audios?.length) {
                    addUrl(`/ulama/${scholarSlug}/audios`, 0.6, 'yearly');
                    for (const a of u.audios) addUrl(`/ulama/${scholarSlug}/audios/${a.id}`, 0.6, 'yearly');
                }
                if (u.videos?.length) {
                    addUrl(`/ulama/${scholarSlug}/videos`, 0.6, 'yearly');
                    for (const v of u.videos) addUrl(`/ulama/${scholarSlug}/videos/${v.id}`, 0.6, 'yearly');
                }
                if (u.bio) addUrl(`/ulama/${scholarSlug}/bio`, 0.5, 'yearly');
            }

            const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
            setCached('sitemap_xml', xml, 3600_000);
            return new Response(xml, {
                status: 200,
                headers: {
                    'Content-Type': 'application/xml; charset=utf-8',
                    ...CORS_HEADERS,
                    ...cacheHeaders(3600, 86400),
                },
            });
        }

        // ─── ImageKit Auth & Upload ────────────────────────────────
        if (method === 'GET' && pathname === '/api/imagekit/auth') {
            const auth = await getImageKitAuthParams(env.IMAGEKIT_PRIVATE_KEY);
            return jsonResponse(auth);
        }

        if (method === 'POST' && pathname === '/api/ulama/upload') {
            const { file, fileName, folder, adminEmail } = await readJsonBody(request);
            if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
            if (!file || !fileName) return jsonResponse({ message: 'File and fileName required' }, 400);
            const result = await uploadToImageKit({
                file,
                fileName,
                folder,
                privateKey: env.IMAGEKIT_PRIVATE_KEY,
            });
            return jsonResponse(result);
        }

        // ─── Surahs (Instant 0ms from local quran.json!) ───────────
        if (method === 'GET' && pathname === '/api/surahs') {
            const chapters = await getQuranChapters(env, request.url);
            if (chapters) {
                return jsonResponse({ chapters }, 200, cacheHeaders(86400, 604800));
            }
            const cached = getCached('quran_chapters');
            if (cached) return jsonResponse(cached, 200, cacheHeaders(86400, 604800));
            const data = await fetchJsonWithTimeout('https://api.quran.com/api/v4/chapters');
            setCached('quran_chapters', data, 86400_000);
            return jsonResponse(data, 200, cacheHeaders(86400, 604800));
        }

        // ─── Fast Local Surah Verses Endpoint ──────────────────────
        if (method === 'GET' && segments[0] === 'api' && segments[1] === 'surahs' && segments.length === 3) {
            const surah = await getSurahVerses(segments[2], env, request.url);
            if (!surah) return jsonResponse({ message: 'Surah not found' }, 404);
            return jsonResponse(surah, 200, cacheHeaders(86400, 2592000));
        }

        // ─── Reciters (Cached Proxy) ───────────────────────────────
        if (method === 'GET' && pathname === '/api/reciters') {
            const cached = getCached('quran_reciters');
            if (cached) return jsonResponse(cached, 200, cacheHeaders(86400, 604800));
            const data = await fetchJsonWithTimeout('https://api.quran.com/api/v4/resources/recitations');
            setCached('quran_reciters', data, 86400_000);
            return jsonResponse(data, 200, cacheHeaders(86400, 604800));
        }

        // ─── Ultra-Fast Pre-Indexed Quran Search ───────────────────
        if (method === 'GET' && pathname === '/api/search') {
            const q = url.searchParams.get('q');
            if (!q) return jsonResponse({ code: 200, status: 'OK', data: { count: 0, matches: [] } });
            const matches = await searchQuran(q, env, request.url, 50);
            return jsonResponse(
                { code: 200, status: 'OK', data: { count: matches.length, matches } },
                200,
                cacheHeaders(3600, 86400)
            );
        }

        // ─── Dorar.net Hadith Sharh & Takhrij Proxy (No JSDOM!) ────
        if (method === 'GET' && pathname === '/api/hadith/sharh') {
            const text = url.searchParams.get('text');
            if (!text) return jsonResponse({ error: 'text required' }, 400);

            const matn = extractMatn(text);
            const searchWords = removeTashkeel(matn)
                .split(/\s+/)
                .filter((w) => w.length > 1)
                .slice(0, 8)
                .join(' ');

            const cacheKey = `dorar:${searchWords}`;
            const cached = getCached(cacheKey);
            if (cached) return jsonResponse(cached, 200, cacheHeaders(86400, 604800));

            const encoded = encodeURIComponent(searchWords);
            const [takhrijRes, sharhRes] = await Promise.allSettled([
                fetchJsonWithTimeout(`https://dorar.net/dorar_api.json?skey=${encoded}`, {
                    headers: { 'User-Agent': 'Mozilla/5.0' },
                }),
                fetchJsonWithTimeout(`https://dorar.net/dorar_api.json?skey=${encoded}&t=3`, {
                    headers: { 'User-Agent': 'Mozilla/5.0' },
                }),
            ]);

            let takhrij = [];
            if (takhrijRes.status === 'fulfilled') {
                const htmlResult = takhrijRes.value?.ahadith?.result;
                if (htmlResult && !htmlResult.includes('لا يوجد نتائج')) {
                    takhrij = parseTakhrijHTML(htmlResult);
                }
            }

            let sharh = [];
            if (sharhRes.status === 'fulfilled') {
                const sharhHtml = sharhRes.value?.ahadith?.result;
                if (sharhHtml && !sharhHtml.includes('لا يوجد نتائج')) {
                    sharh = parseTakhrijHTML(sharhHtml);
                }
            }

            const payload = { found: takhrij.length > 0 || sharh.length > 0, takhrij, sharh };
            if (payload.found) setCached(cacheKey, payload, 86400_000);
            return jsonResponse(payload, 200, cacheHeaders(3600, 86400));
        }

        // ─── Tafsir API Proxy (Cached + Edge-Cached 30d) ───────────
        if (method === 'GET' && segments[0] === 'api' && segments[1] === 'tafsir' && segments.length === 5) {
            const [, , tafsirId, surahNumber, ayahNumber] = segments;
            const cacheKey = `tafsir:${tafsirId}:${surahNumber}:${ayahNumber}`;
            const cached = getCached(cacheKey);
            if (cached) return jsonResponse(cached, 200, cacheHeaders(86400, 2592000));

            const data = await fetchJsonWithTimeout(
                `http://api.quran-tafseer.com/tafseer/${tafsirId}/${surahNumber}/${ayahNumber}`
            );
            setCached(cacheKey, data, 86400_000);
            return jsonResponse(data, 200, cacheHeaders(86400, 2592000));
        }

        // ─── Bookmarks ─────────────────────────────────────────────
        if (pathname === '/api/bookmarks') {
            if (method === 'GET') {
                return jsonResponse(await storage.listBookmarks());
            }
            if (method === 'POST') {
                const { surahNumber, ayahNumber, note } = await readJsonBody(request);
                return jsonResponse(await storage.createBookmark({ surahNumber, ayahNumber, note }), 201);
            }
        }

        // ─── Posts & Replies ───────────────────────────────────────
        if (pathname === '/api/posts') {
            if (method === 'GET') {
                const isBlogParam = url.searchParams.get('isBlog');
                const tag = url.searchParams.get('tag') || undefined;
                const adminEmail = url.searchParams.get('adminEmail');
                const isBlog = isBlogParam !== null ? isBlogParam === 'true' : undefined;
                const includeUnapproved = isAdminEmail(adminEmail, env);
                const posts = await storage.listPosts({ isBlog, tag, includeUnapproved });
                return jsonResponse(posts, 200, includeUnapproved ? {} : cacheHeaders(30, 60));
            }
            if (method === 'POST') {
                const { title, content, author, authorId, isBlog, authorEmail, imageUrl, tags } = await readJsonBody(request);
                if (isBlog && !isAdminEmail(authorEmail, env)) {
                    return jsonResponse({ message: 'Unauthorized: Only admin can create blog posts' }, 403);
                }
                const isApproved = isAdminEmail(authorEmail, env);
                const post = await storage.createPost({ title, content, author, authorId, isBlog, imageUrl, tags, isApproved });
                return jsonResponse(post, 201);
            }
        }

        if (segments[0] === 'api' && segments[1] === 'posts' && segments.length >= 3) {
            const postId = decodeURIComponent(segments[2]);
            const sub = segments[3];

            if (!sub) {
                if (method === 'GET') {
                    const post = await storage.getPost(postId);
                    if (!post) return jsonResponse({ message: 'Post not found' }, 404);
                    return jsonResponse(post, 200, cacheHeaders(30, 60));
                }
                if (method === 'PUT') {
                    const { title, content, authorEmail, authorId, tags, imageUrl } = await readJsonBody(request);
                    const existing = await storage.getPost(postId);
                    if (!existing) return jsonResponse({ message: 'Post not found' }, 404);
                    if (!isAdminEmail(authorEmail, env) && existing.authorId !== authorId) {
                        return jsonResponse({ message: 'Unauthorized' }, 403);
                    }
                    const updated = await storage.updatePost(existing._id, { title, content, tags, imageUrl });
                    return jsonResponse(updated);
                }
                if (method === 'DELETE') {
                    const adminEmail = url.searchParams.get('adminEmail');
                    const authorId = url.searchParams.get('authorId');
                    const existing = await storage.getPost(postId);
                    if (!existing) return jsonResponse({ message: 'Post not found' }, 404);
                    if (!isAdminEmail(adminEmail, env) && (!authorId || existing.authorId !== authorId)) {
                        return jsonResponse({ message: 'Unauthorized' }, 403);
                    }
                    await storage.deletePost(existing._id);
                    return jsonResponse({ message: 'Post deleted successfully' });
                }
            }

            if (sub === 'approve' && method === 'PUT') {
                const { adminEmail } = await readJsonBody(request);
                if (!isAdminEmail(adminEmail, env)) {
                    return jsonResponse({ message: 'Unauthorized: Only admin can approve posts' }, 403);
                }
                const approved = await storage.approvePost(postId);
                if (!approved) return jsonResponse({ message: 'Post not found' }, 404);
                return jsonResponse(approved);
            }

            if (sub === 'vote' && method === 'POST') {
                const { userId, vote } = await readJsonBody(request);
                if (!userId) return jsonResponse({ message: 'User ID required' }, 400);
                const voted = await storage.votePost(postId, userId, vote);
                if (!voted) return jsonResponse({ message: 'Post not found' }, 404);
                return jsonResponse(voted);
            }

            if (sub === 'replies') {
                if (method === 'GET') {
                    return jsonResponse(await storage.listReplies(postId));
                }
                if (method === 'POST') {
                    const { content, author, authorId } = await readJsonBody(request);
                    return jsonResponse(await storage.createReply(postId, { content, author, authorId }), 201);
                }
            }
        }

        // ─── Categories ────────────────────────────────────────────
        if (pathname === '/api/categories') {
            if (method === 'GET') {
                return jsonResponse(await storage.listCategories(), 200, cacheHeaders(60, 120));
            }
            if (method === 'POST') {
                const { name, adminEmail } = await readJsonBody(request);
                if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                try {
                    return jsonResponse(await storage.createCategory(name), 201);
                } catch (err) {
                    if (err.code === 11000) return jsonResponse({ message: 'هذا التصنيف موجود بالفعل' }, 400);
                    throw err;
                }
            }
        }

        if (segments[0] === 'api' && segments[1] === 'categories' && segments.length === 3 && method === 'DELETE') {
            const adminEmail = url.searchParams.get('adminEmail');
            if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
            await storage.deleteCategory(segments[2]);
            return jsonResponse({ message: 'Category deleted' });
        }

        // ─── Live Streams ──────────────────────────────────────────
        if (pathname === '/api/livestreams') {
            if (method === 'GET') {
                const category = url.searchParams.get('category') || undefined;
                return jsonResponse(await storage.listLiveStreams({ category }), 200, cacheHeaders(60, 120));
            }
            if (method === 'POST') {
                const { title, url: streamUrl, type, category, adminEmail } = await readJsonBody(request);
                if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                return jsonResponse(
                    await storage.createLiveStream({ title, url: streamUrl, type, category, addedBy: adminEmail }),
                    201
                );
            }
        }

        if (segments[0] === 'api' && segments[1] === 'livestreams' && segments.length === 3 && method === 'DELETE') {
            const adminEmail = url.searchParams.get('adminEmail');
            if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
            await storage.deleteLiveStream(segments[2]);
            return jsonResponse({ message: 'Live stream deleted' });
        }

        // ─── Ulama (Scholars) & Nested Content ─────────────────────
        if (pathname === '/api/ulama') {
            if (method === 'GET') {
                const search = url.searchParams.get('search') || undefined;
                const sort = url.searchParams.get('sort') || undefined;
                return jsonResponse(await storage.listUlama({ search, sort }), 200, cacheHeaders(60, 180));
            }
            if (method === 'POST') {
                const { name, description, style, image, bio, adminEmail } = await readJsonBody(request);
                if (!isAdminEmail(adminEmail, env)) {
                    return jsonResponse({ message: 'Unauthorized: Only admin can create ulama entries' }, 403);
                }
                return jsonResponse(
                    await storage.createUlama({ name, description, style, image, bio, addedBy: adminEmail }),
                    201
                );
            }
        }

        if (segments[0] === 'api' && segments[1] === 'ulama' && segments.length >= 3) {
            const idOrSlug = decodeURIComponent(segments[2]);
            const sub = segments[3];
            const itemId = segments[4] ? decodeURIComponent(segments[4]) : null;

            if (!sub) {
                if (method === 'GET') {
                    const u = await storage.getUlama(idOrSlug);
                    if (!u) return jsonResponse({ message: 'Ulama not found' }, 404);
                    return jsonResponse(u, 200, cacheHeaders(60, 180));
                }
                if (method === 'PUT') {
                    const { name, description, style, image, bio, adminEmail } = await readJsonBody(request);
                    if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                    const updated = await storage.updateUlama(idOrSlug, { name, description, style, image, bio });
                    if (!updated) return jsonResponse({ message: 'Ulama not found' }, 404);
                    return jsonResponse(updated);
                }
                if (method === 'DELETE') {
                    const adminEmail = url.searchParams.get('adminEmail');
                    if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                    const deleted = await storage.deleteUlama(idOrSlug);
                    if (!deleted) return jsonResponse({ message: 'Ulama not found' }, 404);
                    return jsonResponse({ message: 'Ulama deleted successfully' });
                }
            }

            if (sub === 'articles' || sub === 'audios' || sub === 'videos') {
                if (!itemId && method === 'POST') {
                    const body = await readJsonBody(request);
                    if (!isAdminEmail(body.adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                    const { adminEmail: _unused, ...item } = body;
                    const updated = await storage.addUlamaItem(idOrSlug, sub, item);
                    if (!updated) return jsonResponse({ message: 'Ulama not found' }, 404);
                    return jsonResponse(updated, 201);
                }
                if (itemId && method === 'PUT') {
                    const body = await readJsonBody(request);
                    if (!isAdminEmail(body.adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                    const { adminEmail: _unused, ...updates } = body;
                    const result = await storage.updateUlamaItem(idOrSlug, sub, itemId, updates);
                    if (result.error === 'ulama_not_found') return jsonResponse({ message: 'Ulama not found' }, 404);
                    if (result.error === 'item_not_found') return jsonResponse({ message: 'Item not found' }, 404);
                    return jsonResponse(result.data);
                }
                if (itemId && method === 'DELETE') {
                    const adminEmail = url.searchParams.get('adminEmail');
                    if (!isAdminEmail(adminEmail, env)) return jsonResponse({ message: 'Unauthorized' }, 403);
                    const updated = await storage.deleteUlamaItem(idOrSlug, sub, itemId);
                    if (!updated) return jsonResponse({ message: 'Ulama not found' }, 404);
                    return jsonResponse(updated);
                }
            }
        }

        return jsonResponse({ message: 'Not Found' }, 404);
    } catch (error) {
        console.error(`[API Error] ${method} ${pathname}:`, error);
        return jsonResponse({ message: error?.message || 'Internal Server Error' }, 500);
    }
}
