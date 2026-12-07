// Pre-normalized ultra-fast Quran search & instant chapter metadata

const DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g;

export function normalizeQuranText(text) {
    if (!text) return '';
    return text
        .replace(DIACRITICS_RE, '')
        .replace(/[إأآٱ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي');
}

let cachedQuranRaw = null;
let cachedSearchIndex = null;
let cachedChapters = null;

async function loadQuranData(env, requestUrl) {
    if (cachedQuranRaw) return cachedQuranRaw;

    // 1. Cloudflare Pages ASSETS binding (zero Worker bundle bloat!)
    if (env?.ASSETS && requestUrl) {
        try {
            const assetUrl = new URL('/data/quran.json', requestUrl);
            const res = await env.ASSETS.fetch(assetUrl);
            if (res.ok) {
                cachedQuranRaw = await res.json();
                return cachedQuranRaw;
            }
        } catch (err) {
            console.error('ASSETS quran.json load error:', err);
        }
    }

    // 2. Node.js / Vercel filesystem fallback (dynamic import so Workers bundler never pulls fs)
    try {
        const fsModule = 'node:fs/promises';
        const pathModule = 'node:path';
        const urlModule = 'node:url';
        const fs = await import(/* @vite-ignore */ fsModule);
        const path = await import(/* @vite-ignore */ pathModule);
        const { fileURLToPath } = await import(/* @vite-ignore */ urlModule);
        const dir = path.dirname(fileURLToPath(import.meta.url));
        const candidates = [
            path.resolve(dir, '../server/data/quran.json'),
            path.resolve(dir, '../public/data/quran.json'),
            path.resolve(process.cwd(), 'server/data/quran.json'),
            path.resolve(process.cwd(), 'public/data/quran.json'),
        ];
        for (const p of candidates) {
            try {
                const raw = await fs.readFile(/*turbopackIgnore: true*/ p, 'utf8');
                cachedQuranRaw = JSON.parse(raw);
                return cachedQuranRaw;
            } catch {
                // try next candidate
            }
        }
    } catch {
        // non-Node runtime
    }

    return null;
}

export async function getQuranChapters(env, requestUrl) {
    if (cachedChapters) return cachedChapters;
    const data = await loadQuranData(env, requestUrl);
    if (!data) return null;

    cachedChapters = data.map((surah) => ({
        id: surah.id,
        name_arabic: surah.name,
        name_simple: surah.transliteration,
        revelation_place: surah.type === 'meccan' ? 'makkah' : 'madinah',
        verses_count: surah.total_verses || surah.verses?.length || 0,
        translated_name: { name: surah.transliteration },
    }));
    return cachedChapters;
}

export async function getSurahVerses(surahId, env, requestUrl) {
    const data = await loadQuranData(env, requestUrl);
    if (!data) return null;
    const surah = data.find((s) => s.id === Number(surahId));
    if (!surah) return null;
    return surah;
}

export async function searchQuran(query, env, requestUrl, limit = 50) {
    const normalizedQuery = normalizeQuranText(query).trim();
    if (!normalizedQuery) return [];

    if (!cachedSearchIndex) {
        const data = await loadQuranData(env, requestUrl);
        if (!data) return [];
        const index = [];
        for (const surah of data) {
            const surahMeta = {
                number: surah.id,
                name: surah.name,
                englishName: surah.transliteration,
                revelationType: surah.type,
            };
            for (const verse of surah.verses) {
                index.push({
                    number: verse.id,
                    text: verse.text,
                    norm: normalizeQuranText(verse.text),
                    surah: surahMeta,
                    numberInSurah: verse.id,
                });
            }
        }
        cachedSearchIndex = index;
    }

    const matches = [];
    for (let i = 0; i < cachedSearchIndex.length; i++) {
        const item = cachedSearchIndex[i];
        if (item.norm.includes(normalizedQuery)) {
            matches.push({
                number: item.number,
                text: item.text,
                surah: item.surah,
                numberInSurah: item.numberInSurah,
            });
            if (matches.length >= limit) break;
        }
    }
    return matches;
}

export async function getQuranRaw(env, requestUrl) {
    return loadQuranData(env, requestUrl);
}
