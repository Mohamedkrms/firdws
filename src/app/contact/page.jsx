import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Contact';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'اتصل بنا',
        description:
            'تواصل مع فريق منصة فردوس للاستفسارات والدعم والمقترحات عبر صفحة اتصل بنا.',
        url: '/contact',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
