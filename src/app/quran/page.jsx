import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Quran';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'القرآن الكريم مكتوب كاملاً',
        description:
            'تصفح واقرأ القرآن الكريم كاملاً بالخط العثماني الواضح، فهرس ١١٤ سورة مع إمكانية الاستماع والتفسير.',
        url: '/quran',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
