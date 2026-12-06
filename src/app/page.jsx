import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Home';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'القرآن الكريم والسنة النبوية',
        description:
            'منصة إسلامية شاملة لقراءة القرآن الكريم والاستماع لأكثر من 100 قارئ، تصفح الأحاديث النبوية من الكتب الستة، مكتبة كتب إسلامية، إذاعات قرآنية مباشرة، ومدونة إسلامية.',
        url: '/',
        type: 'website',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
