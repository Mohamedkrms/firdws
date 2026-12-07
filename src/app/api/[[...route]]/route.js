import { handleRequest } from '../../../../backend/app.mjs';
import { getStorage } from '../../../../backend/nodeStorage.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function handler(request) {
    const storage = await getStorage(process.env);
    return handleRequest(request, process.env, storage);
}

export {
    handler as GET,
    handler as POST,
    handler as PUT,
    handler as PATCH,
    handler as DELETE,
    handler as OPTIONS,
    handler as HEAD,
};
