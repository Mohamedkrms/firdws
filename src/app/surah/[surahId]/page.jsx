import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Surah';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { surahId } = await params;
    const id = String(surahId ?? '');
    return baseMetadata({
        title: `سورة ${id}`,
        description: `قراءة سورة ${id} من القرآن الكريم مكتوبة كاملة مع التفسير والاستماع.`,
        url: `/surah/${id}`,
        type: 'article',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
