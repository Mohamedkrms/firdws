// Cloudflare D1 (Edge SQLite) storage adapter — ultra-fast edge SQL with zero N+1 queries!

function genId() {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 24);
}

function makeSlug(text, fallback = 'item') {
    const cleaned = (text || '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\u0621-\u064A\u0660-\u0669\-]/g, '');
    return cleaned || fallback;
}

function parseJson(val, fallback) {
    if (!val) return fallback;
    try {
        return JSON.parse(val);
    } catch {
        return fallback;
    }
}

function mapPost(row) {
    if (!row) return null;
    return {
        _id: row.id,
        title: row.title,
        slug: row.slug,
        content: row.content,
        author: row.author,
        authorId: row.author_id,
        isBlog: Boolean(row.is_blog),
        imageUrl: row.image_url,
        tags: parseJson(row.tags, []),
        upvoters: parseJson(row.upvoters, []),
        downvoters: parseJson(row.downvoters, []),
        isApproved: Boolean(row.is_approved),
        date: row.date,
        ...(row.reply_count !== undefined ? { replyCount: Number(row.reply_count) } : {}),
    };
}

function mapUlama(row) {
    if (!row) return null;
    return {
        _id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        style: row.style,
        image: row.image,
        bio: row.bio,
        articles: parseJson(row.articles, []),
        audios: parseJson(row.audios, []),
        videos: parseJson(row.videos, []),
        addedBy: row.added_by,
        date: row.date,
    };
}

export function createD1Storage(db) {
    async function uniqueSlug(table, title, fallback) {
        const base = makeSlug(title, fallback);
        let slug = base;
        let counter = 1;
        while (true) {
            const exists = await db.prepare(`SELECT 1 FROM ${table} WHERE slug = ? LIMIT 1`).bind(slug).first();
            if (!exists) return slug;
            slug = `${base}-${counter++}`;
        }
    }

    return {
        kind: 'cloudflare-d1',

        async listBookmarks() {
            const { results } = await db.prepare('SELECT id as _id, surah_number as surahNumber, ayah_number as ayahNumber, note, date FROM bookmarks ORDER BY date DESC').all();
            return results || [];
        },
        async createBookmark({ surahNumber, ayahNumber, note }) {
            const id = genId();
            const date = new Date().toISOString();
            await db.prepare('INSERT INTO bookmarks (id, surah_number, ayah_number, note, date) VALUES (?, ?, ?, ?, ?)')
                .bind(id, surahNumber, ayahNumber, note || '', date)
                .run();
            return { _id: id, surahNumber, ayahNumber, note: note || '', date };
        },

        async listPosts({ isBlog, tag, includeUnapproved }) {
            const where = [];
            const params = [];
            if (isBlog !== undefined) {
                where.push('p.is_blog = ?');
                params.push(isBlog ? 1 : 0);
            }
            if (!includeUnapproved) {
                where.push('p.is_approved = 1');
            }
            const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
            const sql = `
                SELECT p.*, COUNT(r.id) as reply_count
                FROM posts p
                LEFT JOIN replies r ON r.post_id = p.id
                ${whereSql}
                GROUP BY p.id
                ORDER BY p.date DESC
            `;
            const { results } = await db.prepare(sql).bind(...params).all();
            let posts = (results || []).map(mapPost);
            if (tag) {
                posts = posts.filter((p) => p.tags.includes(tag));
            }
            return posts;
        },
        async getPost(idOrSlug) {
            const row = await db
                .prepare(`
                    SELECT p.*, COUNT(r.id) as reply_count
                    FROM posts p
                    LEFT JOIN replies r ON r.post_id = p.id
                    WHERE p.id = ? OR p.slug = ?
                    GROUP BY p.id
                    LIMIT 1
                `)
                .bind(idOrSlug, idOrSlug)
                .first();
            return mapPost(row);
        },
        async createPost({ title, content, author, authorId, isBlog, imageUrl, tags, isApproved }) {
            const id = genId();
            const slug = await uniqueSlug('posts', title, 'post');
            const date = new Date().toISOString();
            await db
                .prepare(`
                    INSERT INTO posts (id, title, slug, content, author, author_id, is_blog, image_url, tags, upvoters, downvoters, is_approved, date)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', ?, ?)
                `)
                .bind(
                    id,
                    title,
                    slug,
                    content,
                    author || 'Anonymous',
                    authorId || '',
                    isBlog ? 1 : 0,
                    imageUrl || '',
                    JSON.stringify(tags || []),
                    isApproved ? 1 : 0,
                    date
                )
                .run();
            return this.getPost(id);
        },
        async updatePost(postId, updates) {
            const existing = await this.getPost(postId);
            if (!existing) return null;
            const title = updates.title || existing.title;
            const content = updates.content || existing.content;
            const imageUrl = updates.imageUrl !== undefined ? updates.imageUrl : existing.imageUrl;
            const tags = updates.tags !== undefined ? updates.tags : existing.tags;
            await db
                .prepare('UPDATE posts SET title = ?, content = ?, image_url = ?, tags = ? WHERE id = ?')
                .bind(title, content, imageUrl || '', JSON.stringify(tags), postId)
                .run();
            return this.getPost(postId);
        },
        async approvePost(postId) {
            const existing = await this.getPost(postId);
            if (!existing) return null;
            await db.prepare('UPDATE posts SET is_approved = 1 WHERE id = ?').bind(postId).run();
            return this.getPost(postId);
        },
        async deletePost(postId) {
            const existing = await this.getPost(postId);
            if (!existing) return false;
            await db.batch([
                db.prepare('DELETE FROM replies WHERE post_id = ?').bind(postId),
                db.prepare('DELETE FROM posts WHERE id = ?').bind(postId),
            ]);
            return true;
        },
        async votePost(postId, userId, vote) {
            const post = await this.getPost(postId);
            if (!post) return null;
            const upvoters = post.upvoters.filter((id) => id !== userId);
            const downvoters = post.downvoters.filter((id) => id !== userId);
            if (Number(vote) === 1) upvoters.push(userId);
            else if (Number(vote) === -1) downvoters.push(userId);
            await db
                .prepare('UPDATE posts SET upvoters = ?, downvoters = ? WHERE id = ?')
                .bind(JSON.stringify(upvoters), JSON.stringify(downvoters), postId)
                .run();
            return { ...post, upvoters, downvoters };
        },

        async listReplies(postId) {
            const { results } = await db
                .prepare('SELECT id as _id, post_id as postId, content, author, author_id as authorId, date FROM replies WHERE post_id = ? ORDER BY date ASC')
                .bind(postId)
                .all();
            return results || [];
        },
        async createReply(postId, { content, author, authorId }) {
            const id = genId();
            const date = new Date().toISOString();
            await db
                .prepare('INSERT INTO replies (id, post_id, content, author, author_id, date) VALUES (?, ?, ?, ?, ?, ?)')
                .bind(id, postId, content, author || 'Anonymous', authorId || '', date)
                .run();
            return { _id: id, postId, content, author: author || 'Anonymous', authorId: authorId || '', date };
        },

        async listCategories() {
            const { results } = await db.prepare('SELECT id as _id, name, date FROM categories ORDER BY date DESC').all();
            return results || [];
        },
        async createCategory(name) {
            const id = genId();
            const date = new Date().toISOString();
            try {
                await db.prepare('INSERT INTO categories (id, name, date) VALUES (?, ?, ?)').bind(id, name, date).run();
            } catch (err) {
                if (String(err.message || '').includes('UNIQUE')) {
                    err.code = 11000;
                }
                throw err;
            }
            return { _id: id, name, date };
        },
        async deleteCategory(id) {
            await db.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
        },

        async listLiveStreams({ category } = {}) {
            if (category) {
                const { results } = await db
                    .prepare('SELECT id as _id, title, url, type, category, added_by as addedBy, date FROM livestreams WHERE category = ? ORDER BY date DESC')
                    .bind(category)
                    .all();
                return results || [];
            }
            const { results } = await db
                .prepare('SELECT id as _id, title, url, type, category, added_by as addedBy, date FROM livestreams ORDER BY date DESC')
                .all();
            return results || [];
        },
        async createLiveStream({ title, url, type, category, addedBy }) {
            const id = genId();
            const date = new Date().toISOString();
            await db
                .prepare('INSERT INTO livestreams (id, title, url, type, category, added_by, date) VALUES (?, ?, ?, ?, ?, ?, ?)')
                .bind(id, title, url, type, category || '', addedBy || '', date)
                .run();
            return { _id: id, title, url, type, category: category || '', addedBy: addedBy || '', date };
        },
        async deleteLiveStream(id) {
            await db.prepare('DELETE FROM livestreams WHERE id = ?').bind(id).run();
        },

        async listUlama({ search, sort } = {}) {
            const orderBy = sort === 'newest' ? 'date DESC' : 'name ASC';
            let stmt;
            if (search) {
                const like = `%${search}%`;
                stmt = db
                    .prepare(`SELECT * FROM ulama WHERE name LIKE ? OR description LIKE ? OR style LIKE ? ORDER BY ${orderBy}`)
                    .bind(like, like, like);
            } else {
                stmt = db.prepare(`SELECT * FROM ulama ORDER BY ${orderBy}`);
            }
            const { results } = await stmt.all();
            return (results || []).map(mapUlama);
        },
        async getUlama(idOrSlug) {
            const row = await db.prepare('SELECT * FROM ulama WHERE slug = ? OR id = ? LIMIT 1').bind(idOrSlug, idOrSlug).first();
            return mapUlama(row);
        },
        async createUlama({ name, description, style, image, bio, addedBy }) {
            const id = genId();
            const slug = await uniqueSlug('ulama', name, 'ulama');
            const date = new Date().toISOString();
            await db
                .prepare(`
                    INSERT INTO ulama (id, name, slug, description, style, image, bio, articles, audios, videos, added_by, date)
                    VALUES (?, ?, ?, ?, ?, ?, ?, '[]', '[]', '[]', ?, ?)
                `)
                .bind(id, name, slug, description || '', style || '', image || '', bio || '', addedBy || '', date)
                .run();
            return this.getUlama(id);
        },
        async updateUlama(idOrSlug, updates) {
            const u = await this.getUlama(idOrSlug);
            if (!u) return null;
            await db
                .prepare('UPDATE ulama SET name = ?, description = ?, style = ?, image = ?, bio = ? WHERE id = ?')
                .bind(
                    updates.name || u.name,
                    updates.description || u.description,
                    updates.style || u.style,
                    updates.image || u.image,
                    updates.bio || u.bio,
                    u._id
                )
                .run();
            return this.getUlama(u._id);
        },
        async deleteUlama(idOrSlug) {
            const u = await this.getUlama(idOrSlug);
            if (!u) return false;
            await db.prepare('DELETE FROM ulama WHERE id = ?').bind(u._id).run();
            return true;
        },
        async addUlamaItem(idOrSlug, field, item) {
            const u = await this.getUlama(idOrSlug);
            if (!u) return null;
            const list = [...(u[field] || []), { id: Date.now().toString(), ...item, date: new Date().toISOString() }];
            await db.prepare(`UPDATE ulama SET ${field} = ? WHERE id = ?`).bind(JSON.stringify(list), u._id).run();
            return { ...u, [field]: list };
        },
        async updateUlamaItem(idOrSlug, field, itemId, updates) {
            const u = await this.getUlama(idOrSlug);
            if (!u) return { error: 'ulama_not_found' };
            const list = [...(u[field] || [])];
            const target = list.find((x) => x.id === itemId);
            if (!target) return { error: 'item_not_found' };
            for (const [k, v] of Object.entries(updates)) {
                if (v !== undefined) target[k] = v;
            }
            await db.prepare(`UPDATE ulama SET ${field} = ? WHERE id = ?`).bind(JSON.stringify(list), u._id).run();
            return { data: { ...u, [field]: list } };
        },
        async deleteUlamaItem(idOrSlug, field, itemId) {
            const u = await this.getUlama(idOrSlug);
            if (!u) return null;
            const list = (u[field] || []).filter((x) => x.id !== itemId);
            await db.prepare(`UPDATE ulama SET ${field} = ? WHERE id = ?`).bind(JSON.stringify(list), u._id).run();
            return { ...u, [field]: list };
        },
        async getSitemapData() {
            const [postsRes, ulamaRes] = await Promise.all([
                db.prepare('SELECT id, slug, date FROM posts WHERE is_approved = 1').all(),
                db.prepare('SELECT id, slug, bio, audios, videos FROM ulama').all(),
            ]);
            return {
                posts: (postsRes.results || []).map((r) => ({ _id: r.id, slug: r.slug, date: r.date })),
                ulama: (ulamaRes.results || []).map((r) => ({
                    _id: r.id,
                    slug: r.slug,
                    bio: r.bio,
                    audios: parseJson(r.audios, []),
                    videos: parseJson(r.videos, []),
                })),
            };
        },
    };
}
