import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Search';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'البحث',
        description:
            'ابحث في محتوى منصة فردوس من قرآن وسنة وأحاديث وكتب ومدونة وعلماء.',
        url: '/search',
        noindex: true,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
