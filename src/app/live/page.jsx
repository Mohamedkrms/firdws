import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Live';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'الإذاعات المباشرة',
        description:
            'متابعة إذاعات القرآن الكريم والراديو الإسلامي مباشرة عبر منصة فردوس.',
        url: '/live',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
