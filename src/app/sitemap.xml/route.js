import { handleRequest } from '../../../backend/app.mjs';
import { getStorage } from '../../../backend/nodeStorage.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
    const url = new URL('/sitemap.xml', request.url);
    const sitemapRequest = new Request(url, {
        method: 'GET',
        headers: request.headers,
    });
    const storage = await getStorage(process.env);
    return handleRequest(sitemapRequest, process.env, storage);
}
