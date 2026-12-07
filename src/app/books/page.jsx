import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Books';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'كتب إسلامية',
        description:
            'مكتبة كتب إسلامية إلكترونية للقراءة والتحميل في مختلف العلوم الشرعية.',
        url: '/books',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
