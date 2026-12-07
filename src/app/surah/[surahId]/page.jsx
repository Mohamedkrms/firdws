import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Surah';
import { baseMetadata } from '@/lib/seo';
import { getSurahName } from '@/lib/surahNames';

export async function generateMetadata({ params }) {
    const { surahId } = await params;
    const id = String(surahId ?? '');
    const name = getSurahName(id);
    return baseMetadata({
        title: `سورة ${name} مكتوبة كاملة`,
        description: `سورة ${name} مكتوبة كاملة بالتشكيل من المصحف برواية حفص عن عاصم، استمع واقرأ سورة ${name} مع التفسير.`,
        keywords: `سورة ${name}, ${name} مكتوبة, استماع سورة ${name}, القرآن الكريم, تفسير سورة ${name}, تلاوة`,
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
