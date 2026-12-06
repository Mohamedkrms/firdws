/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ['mongoose'],
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: '**' },
        ],
    },
    outputFileTracingIncludes: {
        '/api/[[...route]]': ['./server/data/**/*', './public/data/**/*'],
        '/sitemap.xml': ['./server/data/**/*', './public/data/**/*'],
    },
};

export default nextConfig;
