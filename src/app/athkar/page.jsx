import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Athkar';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'الأذكار والأدعية',
        description:
            'أذكار الصباح والمساء وأذكار النوم والاستيقاظ وأذكار الصلاة وغيرها من أذكار المسلم.',
        url: '/athkar',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
