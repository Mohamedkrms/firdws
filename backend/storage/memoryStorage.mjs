// Local JSON / In-Memory storage adapter (zero-dependency fallback for instant localhost dev & zero-DB edge preview)

function genId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID().replace(/-/g, '').slice(0, 24);
    }
    return Date.now().toString(16) + Math.random().toString(16).slice(2, 14);
}

function makeSlug(text, fallback = 'item') {
    const cleaned = (text || '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\u0621-\u064A\u0660-\u0669\-]/g, '');
    return cleaned || fallback;
}

// Default scholars, shared with the MongoDB adapter so a fresh Atlas database
// is seeded with the same content the in-memory/local mode shows.
export const DEFAULT_ULAMA = [
        {
            _id: 'uthaymeen000000000000001',
            name: 'الشيخ محمد بن صالح العثيمين',
            slug: 'uthaymeen',
            image: 'https://ik.imagekit.io/ajr/ulama/AVT_shaykh-Al-Uthaymin_8112.webp',
            style: 'شروحات ودروس',
            description: 'العلامة محمد بن صالح العثيمين، من كبار علماء العصر، تميز بأسلوبه العلمي الرصين وشروحاته الماتعة.',
            bio: 'الشيخ محمد بن صالح العثيمين (1347 - 1421 هـ) فقيه وعالم مفسر، عضو هيئة كبار العلماء سابقاً وأستاذ بجامعة الإمام محمد بن سعود الإسلامية.',
            articles: [],
            audios: [
                { id: '1', title: 'شرح رياض الصالحين - المقدمة', url: 'https://archive.org/download/SharhRiyadAl-salihin-Uthaymeen/001.mp3', category: 'حديث', date: new Date().toISOString() },
                { id: '2', title: 'شرح رياض الصالحين - باب الإخلاص', url: 'https://archive.org/download/SharhRiyadAl-salihin-Uthaymeen/002.mp3', category: 'حديث', date: new Date().toISOString() },
                { id: '3', title: 'شرح الأربعين النووية - الحديث الأول', url: 'https://archive.org/download/SharhAl-arbainAn-nawawiyah-Uthaymeen/01.mp3', category: 'حديث', date: new Date().toISOString() },
                { id: '4', title: 'شرح عقيدة أهل السنة والجماعة - 1', url: 'https://archive.org/download/SharhAqidahAhlAs-sunnahWal-jamaah-Uthaymeen/01.mp3', category: 'عقيدة', date: new Date().toISOString() },
            ],
            videos: [],
            date: new Date().toISOString(),
        },
        {
            _id: 'binbaz000000000000000002',
            name: 'الشيخ عبد العزيز بن باز',
            slug: 'binbaz',
            image: 'https://upload.wikimedia.org/wikipedia/en/f/f8/Abdulaziz_ibn_Abdullah_Al_Baz.png',
            style: 'فتاوى ودروس',
            description: 'سماحة الشيخ عبد العزيز بن باز، مفتي عام المملكة العربية السعودية سابقاً، إمام أهل السنة في عصره.',
            bio: 'الشيخ عبد العزيز بن عبد الله بن باز (1330 - 1420 هـ) مفتي عام المملكة العربية السعودية ورئيس هيئة كبار العلماء سابقاً.',
            articles: [],
            audios: [
                { id: '1001', title: 'نور على الدرب - الشريط 1', url: 'https://archive.org/download/raj3elsada-nor3laAdrb/0001.mp3', category: 'فتاوى', date: new Date().toISOString() },
                { id: '1002', title: 'نور على الدرب - الشريط 2', url: 'https://archive.org/download/raj3elsada-nor3laAdrb/0002.mp3', category: 'فتاوى', date: new Date().toISOString() },
                { id: '2001', title: 'دروس الفجر والمغرب - الشريط 1', url: 'https://archive.org/download/IbnBazDoroos1-25/1.mp3', category: 'دروس', date: new Date().toISOString() },
            ],
            videos: [],
            date: new Date().toISOString(),
        },
];

const DEFAULT_STATE = () => ({
    bookmarks: [],
    posts: [],
    replies: [],
    categories: [],
    livestreams: [],
    ulama: DEFAULT_ULAMA.map((u) => JSON.parse(JSON.stringify(u))),
});

let memoryState = null;

export function createMemoryStorage({ persistPath = null } = {}) {
    let fsMod = null;

    async function ensureLoaded() {
        if (memoryState) return memoryState;
        if (persistPath) {
            try {
                const modName = 'node:fs/promises';
                fsMod = await import(/* @vite-ignore */ modName);
                const raw = await fsMod.readFile(/*turbopackIgnore: true*/ persistPath, 'utf8');
                memoryState = JSON.parse(raw);
                return memoryState;
            } catch {
                // File does not exist yet
            }
        }
        memoryState = DEFAULT_STATE();
        return memoryState;
    }

    async function persist() {
        if (!persistPath || !fsMod) return;
        try {
            await fsMod.writeFile(/*turbopackIgnore: true*/ persistPath, JSON.stringify(memoryState, null, 2), 'utf8');
        } catch (err) {
            console.error('Local DB persist error:', err.message);
        }
    }

    function uniqueSlug(list, title, fallback) {
        const base = makeSlug(title, fallback);
        let slug = base;
        let counter = 1;
        while (list.some((item) => item.slug === slug)) {
            slug = `${base}-${counter++}`;
        }
        return slug;
    }

    return {
        kind: persistPath ? 'local-json' : 'memory',

        // Bookmarks
        async listBookmarks() {
            const db = await ensureLoaded();
            return [...db.bookmarks].sort((a, b) => new Date(b.date) - new Date(a.date));
        },
        async createBookmark({ surahNumber, ayahNumber, note }) {
            const db = await ensureLoaded();
            const item = { _id: genId(), surahNumber, ayahNumber, note: note || '', date: new Date().toISOString() };
            db.bookmarks.push(item);
            await persist();
            return item;
        },

        // Posts
        async listPosts({ isBlog, tag, includeUnapproved }) {
            const db = await ensureLoaded();
            const replyCounts = new Map();
            for (const r of db.replies) {
                replyCounts.set(r.postId, (replyCounts.get(r.postId) || 0) + 1);
            }
            return db.posts
                .filter((p) => {
                    if (isBlog !== undefined && Boolean(p.isBlog) !== isBlog) return false;
                    if (tag && !(p.tags || []).includes(tag)) return false;
                    if (!includeUnapproved && p.isApproved === false) return false;
                    return true;
                })
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((p) => ({ ...p, replyCount: replyCounts.get(p._id) || 0 }));
        },
        async getPost(idOrSlug) {
            const db = await ensureLoaded();
            const post = db.posts.find((p) => p._id === idOrSlug || p.slug === idOrSlug) || null;
            if (!post) return null;
            const replyCount = db.replies.filter((r) => r.postId === post._id).length;
            return { ...post, replyCount };
        },
        async createPost({ title, content, author, authorId, isBlog, imageUrl, tags, isApproved }) {
            const db = await ensureLoaded();
            const post = {
                _id: genId(),
                title,
                slug: uniqueSlug(db.posts, title, 'post'),
                content,
                author: author || 'Anonymous',
                authorId: authorId || '',
                isBlog: Boolean(isBlog),
                imageUrl: imageUrl || '',
                tags: tags || [],
                upvoters: [],
                downvoters: [],
                isApproved: Boolean(isApproved),
                date: new Date().toISOString(),
            };
            db.posts.push(post);
            await persist();
            return post;
        },
        async updatePost(postId, updates) {
            const db = await ensureLoaded();
            const post = db.posts.find((p) => p._id === postId);
            if (!post) return null;
            if (updates.title) post.title = updates.title;
            if (updates.content) post.content = updates.content;
            if (updates.imageUrl !== undefined) post.imageUrl = updates.imageUrl;
            if (updates.tags !== undefined) post.tags = updates.tags;
            await persist();
            return post;
        },
        async approvePost(postId) {
            const db = await ensureLoaded();
            const post = db.posts.find((p) => p._id === postId);
            if (!post) return null;
            post.isApproved = true;
            await persist();
            return post;
        },
        async deletePost(postId) {
            const db = await ensureLoaded();
            const idx = db.posts.findIndex((p) => p._id === postId);
            if (idx === -1) return false;
            db.posts.splice(idx, 1);
            db.replies = db.replies.filter((r) => r.postId !== postId);
            await persist();
            return true;
        },
        async votePost(postId, userId, vote) {
            const db = await ensureLoaded();
            const post = db.posts.find((p) => p._id === postId);
            if (!post) return null;
            post.upvoters = (post.upvoters || []).filter((id) => id !== userId);
            post.downvoters = (post.downvoters || []).filter((id) => id !== userId);
            if (Number(vote) === 1) post.upvoters.push(userId);
            else if (Number(vote) === -1) post.downvoters.push(userId);
            await persist();
            return post;
        },

        // Replies
        async listReplies(postId) {
            const db = await ensureLoaded();
            return db.replies
                .filter((r) => r.postId === postId)
                .sort((a, b) => new Date(a.date) - new Date(b.date));
        },
        async createReply(postId, { content, author, authorId }) {
            const db = await ensureLoaded();
            const reply = {
                _id: genId(),
                postId,
                content,
                author: author || 'Anonymous',
                authorId: authorId || '',
                date: new Date().toISOString(),
            };
            db.replies.push(reply);
            await persist();
            return reply;
        },

        // Categories
        async listCategories() {
            const db = await ensureLoaded();
            return [...db.categories].sort((a, b) => new Date(b.date) - new Date(a.date));
        },
        async createCategory(name) {
            const db = await ensureLoaded();
            if (db.categories.some((c) => c.name === name)) {
                const err = new Error('Duplicate category');
                err.code = 11000;
                throw err;
            }
            const cat = { _id: genId(), name, date: new Date().toISOString() };
            db.categories.push(cat);
            await persist();
            return cat;
        },
        async deleteCategory(id) {
            const db = await ensureLoaded();
            db.categories = db.categories.filter((c) => c._id !== id);
            await persist();
        },

        // Live Streams
        async listLiveStreams({ category } = {}) {
            const db = await ensureLoaded();
            return db.livestreams
                .filter((s) => (!category ? true : s.category === category))
                .sort((a, b) => new Date(b.date) - new Date(a.date));
        },
        async createLiveStream({ title, url, type, category, addedBy }) {
            const db = await ensureLoaded();
            const item = {
                _id: genId(),
                title,
                url,
                type,
                category: category || '',
                addedBy: addedBy || '',
                date: new Date().toISOString(),
            };
            db.livestreams.push(item);
            await persist();
            return item;
        },
        async deleteLiveStream(id) {
            const db = await ensureLoaded();
            db.livestreams = db.livestreams.filter((s) => s._id !== id);
            await persist();
        },

        // Ulama
        async listUlama({ search, sort } = {}) {
            const db = await ensureLoaded();
            let list = [...db.ulama];
            if (search) {
                const q = search.toLowerCase();
                list = list.filter(
                    (u) =>
                        (u.name || '').toLowerCase().includes(q) ||
                        (u.description || '').toLowerCase().includes(q) ||
                        (u.style || '').toLowerCase().includes(q)
                );
            }
            list.sort((a, b) =>
                sort === 'newest'
                    ? new Date(b.date) - new Date(a.date)
                    : (a.name || '').localeCompare(b.name || '', 'ar')
            );
            return list;
        },
        async getUlama(idOrSlug) {
            const db = await ensureLoaded();
            return db.ulama.find((u) => u.slug === idOrSlug || u._id === idOrSlug) || null;
        },
        async createUlama({ name, description, style, image, bio, addedBy }) {
            const db = await ensureLoaded();
            const item = {
                _id: genId(),
                name,
                slug: uniqueSlug(db.ulama, name, 'ulama'),
                description: description || '',
                style: style || '',
                image: image || '',
                bio: bio || '',
                articles: [],
                audios: [],
                videos: [],
                addedBy: addedBy || '',
                date: new Date().toISOString(),
            };
            db.ulama.push(item);
            await persist();
            return item;
        },
        async updateUlama(idOrSlug, updates) {
            const db = await ensureLoaded();
            const u = db.ulama.find((x) => x.slug === idOrSlug || x._id === idOrSlug);
            if (!u) return null;
            if (updates.name) u.name = updates.name;
            if (updates.description) u.description = updates.description;
            if (updates.style) u.style = updates.style;
            if (updates.image) u.image = updates.image;
            if (updates.bio) u.bio = updates.bio;
            await persist();
            return u;
        },
        async deleteUlama(idOrSlug) {
            const db = await ensureLoaded();
            const idx = db.ulama.findIndex((x) => x.slug === idOrSlug || x._id === idOrSlug);
            if (idx === -1) return false;
            db.ulama.splice(idx, 1);
            await persist();
            return true;
        },
        async addUlamaItem(idOrSlug, field, item) {
            const db = await ensureLoaded();
            const u = db.ulama.find((x) => x.slug === idOrSlug || x._id === idOrSlug);
            if (!u) return null;
            u[field] = u[field] || [];
            u[field].push({ id: Date.now().toString(), ...item, date: new Date().toISOString() });
            await persist();
            return u;
        },
        async updateUlamaItem(idOrSlug, field, itemId, updates) {
            const db = await ensureLoaded();
            const u = db.ulama.find((x) => x.slug === idOrSlug || x._id === idOrSlug);
            if (!u) return { error: 'ulama_not_found' };
            const target = (u[field] || []).find((x) => x.id === itemId);
            if (!target) return { error: 'item_not_found' };
            for (const [k, v] of Object.entries(updates)) {
                if (v !== undefined) target[k] = v;
            }
            await persist();
            return { data: u };
        },
        async deleteUlamaItem(idOrSlug, field, itemId) {
            const db = await ensureLoaded();
            const u = db.ulama.find((x) => x.slug === idOrSlug || x._id === idOrSlug);
            if (!u) return null;
            u[field] = (u[field] || []).filter((x) => x.id !== itemId);
            await persist();
            return u;
        },
        async getSitemapData() {
            const db = await ensureLoaded();
            return {
                posts: db.posts.filter((p) => p.isApproved !== false),
                ulama: db.ulama,
            };
        },
    };
}
