import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Listen';
import { baseMetadata } from '@/lib/seo';
import { RECITERS_DATA } from '@/components/recitersdata';

function findReciter(reciterId) {
    const id = String(reciterId ?? '');
    return RECITERS_DATA.find((r) => String(r.id) === id || r.slug === id) || null;
}

export async function generateMetadata({ params }) {
    const { reciterId } = await params;
    const id = String(reciterId ?? '');
    const reciter = findReciter(reciterId);
    const name = reciter?.name?.trim() || id;
    return baseMetadata({
        title: `استماع القرآن بصوت ${name}`,
        description: `استمع إلى القرآن الكريم كاملاً بصوت القارئ ${name} عبر منصة فردوس، مع إمكانية تحميل السور.`,
        keywords: `استماع القرآن, ${name}, تلاوات, تحميل القرآن, قراء القرآن`,
        url: `/listen/${id}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
