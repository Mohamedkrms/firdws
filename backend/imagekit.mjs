// Edge-compatible ImageKit Auth (Web Crypto HMAC-SHA1) & Upload (native fetch)

function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
}

function randomToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return toHex(bytes);
}

export async function getImageKitAuthParams(privateKey) {
    if (!privateKey) {
        throw new Error('IMAGEKIT_PRIVATE_KEY is not configured');
    }
    const token = randomToken();
    const expire = Math.floor(Date.now() / 1000) + 1800; // 30 mins
    const encoder = new TextEncoder();

    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(privateKey),
        { name: 'HMAC', hash: 'SHA-1' },
        false,
        ['sign']
    );

    const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(token + expire));
    const signature = toHex(sigBuffer);

    return { token, expire, signature };
}

export async function uploadToImageKit({ file, fileName, folder, privateKey }) {
    if (!privateKey) {
        throw new Error('IMAGEKIT_PRIVATE_KEY is not configured');
    }

    const folderPath = folder || 'ulama';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', fileName);
    formData.append('folder', `/ulama/${folderPath}`);
    formData.append('tags', `ulama,${folderPath}`);

    const basicAuth = btoa(`${privateKey}:`);
    const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        headers: {
            Authorization: `Basic ${basicAuth}`,
        },
        body: formData,
    });

    const result = await response.json();
    if (!response.ok) {
        throw new Error(result?.message || 'ImageKit upload failed');
    }

    return {
        success: true,
        url: result.url,
        fileId: result.fileId,
        name: result.name,
    };
}
