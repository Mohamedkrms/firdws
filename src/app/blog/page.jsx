import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Blog';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'المدونة الإسلامية',
        description:
            'مقالات ومنشورات إسلامية في الفقه والعقيدة والتفسير والسيرة النبوية من منصة فردوس.',
        url: '/blog',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
