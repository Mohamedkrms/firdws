import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Terms';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'شروط الاستخدام',
        description:
            'شروط وأحكام استخدام منصة فردوس والخدمات المقدمة من خلال الموقع.',
        url: '/terms',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
