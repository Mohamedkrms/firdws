import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Listen';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'استماع القرآن الكريم',
        description:
            'استمع إلى القرآن الكريم بصوت أشهر قراء العالم الإسلامي مثل مشاري العفاسي وعبد الباسط وماهر المعيقلي.',
        url: '/listen',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
