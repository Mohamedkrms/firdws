import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/ListenSurah';
import { baseMetadata } from '@/lib/seo';
import { getSurahName } from '@/lib/surahNames';
import { RECITERS_DATA } from '@/components/recitersdata';

function findReciter(reciterId) {
    const id = String(reciterId ?? '');
    return RECITERS_DATA.find((r) => String(r.id) === id || r.slug === id) || null;
}

export async function generateMetadata({ params }) {
    const { reciterId, surahId } = await params;
    const r = String(reciterId ?? '');
    const s = String(surahId ?? '');
    const reciter = findReciter(reciterId);
    const reciterName = reciter?.name?.trim() || r;
    const surahName = getSurahName(s);
    return baseMetadata({
        title: `سورة ${surahName} بصوت ${reciterName}`,
        description: `استماع لسورة ${surahName} من القرآن الكريم بصوت القارئ ${reciterName}، مع إمكانية التحميل.`,
        keywords: `سورة ${surahName}, ${reciterName}, استماع سورة ${surahName}, تلاوة`,
        url: `/listen/${r}/${s}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
