// Serverless-safe MongoDB (Mongoose) storage adapter with warm connection reuse & zero N+1 queries!
import { DEFAULT_ULAMA } from './memoryStorage.mjs';

let cachedConnPromise = null;
let cachedModels = null;
let seeded = false;

function getModels(mongoose) {
    if (cachedModels) return cachedModels;

    const Bookmark =
        mongoose.models.Bookmark ||
        mongoose.model(
            'Bookmark',
            new mongoose.Schema({
                surahNumber: Number,
                ayahNumber: Number,
                note: String,
                date: { type: Date, default: Date.now },
            })
        );

    const Post =
        mongoose.models.Post ||
        mongoose.model(
            'Post',
            new mongoose.Schema({
                title: { type: String, required: true },
                slug: { type: String, unique: true, sparse: true },
                content: { type: String, required: true },
                author: { type: String, default: 'Anonymous' },
                authorId: { type: String },
                isBlog: { type: Boolean, default: false },
                imageUrl: { type: String },
                tags: [{ type: String }],
                upvoters: [{ type: String }],
                downvoters: [{ type: String }],
                isApproved: { type: Boolean, default: false },
                date: { type: Date, default: Date.now },
            })
        );

    const Reply =
        mongoose.models.Reply ||
        mongoose.model(
            'Reply',
            new mongoose.Schema({
                postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
                content: { type: String, required: true },
                author: { type: String, default: 'Anonymous' },
                authorId: { type: String },
                date: { type: Date, default: Date.now },
            })
        );

    const Category =
        mongoose.models.Category ||
        mongoose.model(
            'Category',
            new mongoose.Schema({
                name: { type: String, required: true, unique: true },
                date: { type: Date, default: Date.now },
            })
        );

    const LiveStream =
        mongoose.models.LiveStream ||
        mongoose.model(
            'LiveStream',
            new mongoose.Schema({
                title: { type: String, required: true },
                url: { type: String, required: true },
                type: { type: String, enum: ['tv', 'radio'], required: true },
                category: { type: String, default: '' },
                addedBy: { type: String },
                date: { type: Date, default: Date.now },
            })
        );

    const Ulama =
        mongoose.models.Ulama ||
        mongoose.model(
            'Ulama',
            new mongoose.Schema({
                name: { type: String, required: true },
                slug: { type: String, unique: true, sparse: true },
                description: { type: String },
                style: { type: String },
                image: { type: String },
                bio: { type: String },
                articles: [{ id: { type: String, required: true }, title: { type: String, required: true }, content: String, category: String, date: { type: Date, default: Date.now } }],
                audios: [{ id: { type: String, required: true }, title: { type: String, required: true }, url: { type: String, required: true }, category: String, description: String, duration: Number, date: { type: Date, default: Date.now } }],
                videos: [{ id: { type: String, required: true }, title: { type: String, required: true }, url: { type: String, required: true }, thumbnail: String, category: String, description: String, duration: Number, date: { type: Date, default: Date.now } }],
                addedBy: String,
                date: { type: Date, default: Date.now },
            })
        );

    cachedModels = { Bookmark, Post, Reply, Category, LiveStream, Ulama };
    return cachedModels;
}

export async function createMongoStorage(mongoUri, mongooseInstance) {
    const mongoose = mongooseInstance || (await import('mongoose')).default;

    async function seedIfEmpty({ Ulama }) {
        if (seeded) return;
        try {
            const count = await Ulama.estimatedDocumentCount();
            if (count === 0 && DEFAULT_ULAMA.length) {
                // Drop the local-only string _id; let MongoDB generate ObjectIds.
                const docs = DEFAULT_ULAMA.map(({ _id, ...rest }) => rest);
                await Ulama.insertMany(docs);
                console.log(`Seeded ${docs.length} default scholars into MongoDB`);
            }
            seeded = true;
        } catch (err) {
            console.error('MongoDB seed skipped:', err.message);
        }
    }

    async function ensureConnected() {
        if (mongoose.connection.readyState === 1) return getModels(mongoose);
        if (!cachedConnPromise) {
            cachedConnPromise = mongoose
                .connect(mongoUri, {
                    serverSelectionTimeoutMS: 5000,
                    maxPoolSize: 10,
                })
                .catch((err) => {
                    cachedConnPromise = null;
                    throw err;
                });
        }
        await cachedConnPromise;
        const models = getModels(mongoose);
        await seedIfEmpty(models);
        return models;
    }

    async function findUlamaDoc(Ulama, idOrSlug) {
        let u = await Ulama.findOne({ slug: idOrSlug });
        if (!u && /^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
            u = await Ulama.findById(idOrSlug);
        }
        return u;
    }

    function makeBaseSlug(text, fallback) {
        const cleaned = (text || '').trim().replace(/\s+/g, '-').replace(/[^\w\u0621-\u064A\u0660-\u0669\-]/g, '');
        return cleaned || fallback;
    }

    return {
        kind: 'mongodb',

        async listBookmarks() {
            const { Bookmark } = await ensureConnected();
            return Bookmark.find().sort({ date: -1 }).lean();
        },
        async createBookmark({ surahNumber, ayahNumber, note }) {
            const { Bookmark } = await ensureConnected();
            return new Bookmark({ surahNumber, ayahNumber, note }).save();
        },

        async listPosts({ isBlog, tag, includeUnapproved }) {
            const { Post, Reply } = await ensureConnected();
            const query = {};
            if (isBlog !== undefined) query.isBlog = isBlog;
            if (tag) query.tags = tag;
            if (!includeUnapproved) {
                query.$or = [{ isApproved: true }, { isApproved: { $exists: false } }];
            }
            const posts = await Post.find(query).sort({ date: -1 }).lean();
            if (posts.length === 0) return [];

            // Single aggregation query instead of N+1 countDocuments!
            const postIds = posts.map((p) => p._id);
            const counts = await Reply.aggregate([
                { $match: { postId: { $in: postIds } } },
                { $group: { _id: '$postId', count: { $sum: 1 } } },
            ]);
            const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
            return posts.map((p) => ({ ...p, replyCount: countMap.get(String(p._id)) || 0 }));
        },
        async getPost(idOrSlug) {
            const { Post, Reply } = await ensureConnected();
            let post = await Post.findOne({ slug: idOrSlug }).lean();
            if (!post && /^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
                post = await Post.findById(idOrSlug).lean();
            }
            if (!post) return null;
            const replyCount = await Reply.countDocuments({ postId: post._id });
            return { ...post, replyCount };
        },
        async createPost({ title, content, author, authorId, isBlog, imageUrl, tags, isApproved }) {
            const { Post } = await ensureConnected();
            const baseSlug = makeBaseSlug(title, 'post');
            let slug = baseSlug;
            let counter = 1;
            while (await Post.exists({ slug })) {
                slug = `${baseSlug}-${counter++}`;
            }
            const doc = new Post({ title, slug, content, author, authorId, isBlog, imageUrl, tags: tags || [], isApproved });
            await doc.save();
            return doc;
        },
        async updatePost(postId, updates) {
            const { Post } = await ensureConnected();
            const post = await Post.findById(postId);
            if (!post) return null;
            if (updates.title) post.title = updates.title;
            if (updates.content) post.content = updates.content;
            if (updates.imageUrl !== undefined) post.imageUrl = updates.imageUrl;
            if (updates.tags !== undefined) post.tags = updates.tags;
            await post.save();
            return post;
        },
        async approvePost(postId) {
            const { Post } = await ensureConnected();
            const post = await Post.findById(postId);
            if (!post) return null;
            post.isApproved = true;
            await post.save();
            return post;
        },
        async deletePost(postId) {
            const { Post, Reply } = await ensureConnected();
            const post = await Post.findByIdAndDelete(postId);
            if (!post) return false;
            await Reply.deleteMany({ postId });
            return true;
        },
        async votePost(postId, userId, vote) {
            const { Post } = await ensureConnected();
            const post = await Post.findById(postId);
            if (!post) return null;
            post.upvoters = post.upvoters.filter((id) => id !== userId);
            post.downvoters = post.downvoters.filter((id) => id !== userId);
            if (Number(vote) === 1) post.upvoters.push(userId);
            else if (Number(vote) === -1) post.downvoters.push(userId);
            await post.save();
            return post;
        },

        async listReplies(postId) {
            const { Reply } = await ensureConnected();
            return Reply.find({ postId }).sort({ date: 1 }).lean();
        },
        async createReply(postId, { content, author, authorId }) {
            const { Reply } = await ensureConnected();
            const doc = new Reply({ postId, content, author, authorId });
            await doc.save();
            return doc;
        },

        async listCategories() {
            const { Category } = await ensureConnected();
            return Category.find().sort({ date: -1 }).lean();
        },
        async createCategory(name) {
            const { Category } = await ensureConnected();
            const doc = new Category({ name });
            await doc.save();
            return doc;
        },
        async deleteCategory(id) {
            const { Category } = await ensureConnected();
            await Category.findByIdAndDelete(id);
        },

        async listLiveStreams({ category } = {}) {
            const { LiveStream } = await ensureConnected();
            const query = category ? { category } : {};
            return LiveStream.find(query).sort({ date: -1 }).lean();
        },
        async createLiveStream({ title, url, type, category, addedBy }) {
            const { LiveStream } = await ensureConnected();
            const doc = new LiveStream({ title, url, type, category: category || '', addedBy });
            await doc.save();
            return doc;
        },
        async deleteLiveStream(id) {
            const { LiveStream } = await ensureConnected();
            await LiveStream.findByIdAndDelete(id);
        },

        async listUlama({ search, sort } = {}) {
            const { Ulama } = await ensureConnected();
            const query = {};
            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { style: { $regex: search, $options: 'i' } },
                ];
            }
            const sortOption = sort === 'newest' ? { date: -1 } : { name: 1 };
            return Ulama.find(query).sort(sortOption).lean();
        },
        async getUlama(idOrSlug) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            return u ? u.toObject() : null;
        },
        async createUlama({ name, description, style, image, bio, addedBy }) {
            const { Ulama } = await ensureConnected();
            const baseSlug = makeBaseSlug(name, 'ulama');
            let slug = baseSlug;
            let counter = 1;
            while (await Ulama.exists({ slug })) {
                slug = `${baseSlug}-${counter++}`;
            }
            const doc = new Ulama({ name, slug, description, style, image, bio, addedBy });
            await doc.save();
            return doc;
        },
        async updateUlama(idOrSlug, updates) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            if (!u) return null;
            if (updates.name) u.name = updates.name;
            if (updates.description) u.description = updates.description;
            if (updates.style) u.style = updates.style;
            if (updates.image) u.image = updates.image;
            if (updates.bio) u.bio = updates.bio;
            await u.save();
            return u;
        },
        async deleteUlama(idOrSlug) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            if (!u) return false;
            await Ulama.findByIdAndDelete(u._id);
            return true;
        },
        async addUlamaItem(idOrSlug, field, item) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            if (!u) return null;
            u[field].push({ id: Date.now().toString(), ...item });
            await u.save();
            return u;
        },
        async updateUlamaItem(idOrSlug, field, itemId, updates) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            if (!u) return { error: 'ulama_not_found' };
            const target = u[field].find((x) => x.id === itemId);
            if (!target) return { error: 'item_not_found' };
            for (const [k, v] of Object.entries(updates)) {
                if (v !== undefined) target[k] = v;
            }
            await u.save();
            return { data: u };
        },
        async deleteUlamaItem(idOrSlug, field, itemId) {
            const { Ulama } = await ensureConnected();
            const u = await findUlamaDoc(Ulama, idOrSlug);
            if (!u) return null;
            u[field] = u[field].filter((x) => x.id !== itemId);
            await u.save();
            return u;
        },
        async getSitemapData() {
            const { Post, Ulama } = await ensureConnected();
            const [posts, ulama] = await Promise.all([
                Post.find({ isApproved: true }, '_id slug date').lean(),
                Ulama.find({}, 'slug _id bio audios videos').lean(),
            ]);
            return { posts, ulama };
        },
    };
}
