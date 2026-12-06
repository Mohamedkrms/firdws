import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/ListenSurah';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { reciterId, surahId } = await params;
    const r = String(reciterId ?? '');
    const s = String(surahId ?? '');
    return baseMetadata({
        title: `سورة ${s} بصوت ${r}`,
        description: `استماع لسورة ${s} من القرآن الكريم بصوت القارئ ${r}.`,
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
