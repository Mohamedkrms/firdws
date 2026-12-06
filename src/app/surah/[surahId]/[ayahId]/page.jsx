import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Ayah';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { surahId, ayahId } = await params;
    const s = String(surahId ?? '');
    const a = String(ayahId ?? '');
    return baseMetadata({
        title: `سورة ${s} - الآية ${a}`,
        description: `قراءة آية ${a} من سورة ${s} من القرآن الكريم مع التفسير.`,
        url: `/surah/${s}/${a}`,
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
