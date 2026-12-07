import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Ulama';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'العلماء والمشايخ',
        description:
            'بعض من علماء الأمة وأئمة المساجد والدعاة مع سيرهم الذاتية وتسجيلاتهم الصوتية.',
        url: '/ulama',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
