import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/BlogPost';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { id } = await params;
    const postId = String(id ?? '');
    return baseMetadata({
        title: `مقالة ${postId}`,
        description: `مقالة عدد ${postId} من مدونة منصة فردوس الإسلامية.`,
        url: `/blog/${postId}`,
        type: 'article',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
