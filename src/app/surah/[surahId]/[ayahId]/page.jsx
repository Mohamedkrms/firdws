import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Ayah';
import { baseMetadata } from '@/lib/seo';
import { getSurahName } from '@/lib/surahNames';

export async function generateMetadata({ params }) {
    const { surahId, ayahId } = await params;
    const s = String(surahId ?? '');
    const a = String(ayahId ?? '');
    const name = getSurahName(s);
    return baseMetadata({
        title: `سورة ${name} - الآية ${a}`,
        description: `قراءة الآية ${a} من سورة ${name} من القرآن الكريم مع التفسير والاستماع.`,
        keywords: `سورة ${name}, الآية ${a}, تفسير الآية ${a}, القرآن الكريم`,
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
