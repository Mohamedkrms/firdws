// Node.js storage factory for Next.js / Vercel serverless functions.
// Uses MongoDB Atlas when MONGO_URI is set, otherwise falls back to in-memory.
import { createMongoStorage } from './storage/mongoStorage.mjs';
import { createMemoryStorage } from './storage/memoryStorage.mjs';

let storagePromise = null;

export async function getStorage(env = process.env) {
    if (!storagePromise) {
        if (env.MONGO_URI) {
            storagePromise = createMongoStorage(env.MONGO_URI).catch((err) => {
                console.error('MongoDB unavailable, using memory fallback:', err.message);
                return createMemoryStorage();
            });
        } else {
            storagePromise = Promise.resolve(createMemoryStorage());
        }
    }
    return storagePromise;
}
