import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/BlogPost';
import { baseMetadata } from '@/lib/seo';
import { getPostMetadata } from '@/lib/serverMetadata';

export async function generateMetadata({ params }) {
    const { id } = await params;
    const postId = String(id ?? '');
    const post = await getPostMetadata(postId);
    return baseMetadata({
        title: post?.title || `مقالة ${postId}`,
        description: post?.description || `مقالة من مدونة منصة فردوس الإسلامية.`,
        url: `/blog/${postId}`,
        type: 'article',
        image: post?.image || undefined,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
