import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/UlamaItem';
import { baseMetadata } from '@/lib/seo';
import { getUlamaMetadata } from '@/lib/serverMetadata';

const TYPE_LABELS = { audio: 'درس صوتي', video: 'درس مرئي', article: 'مقال', articles: 'مقال', audios: 'درس صوتي', videos: 'درس مرئي' };

export async function generateMetadata({ params }) {
    const { scholarId, type, itemId } = await params;
    const s = String(scholarId ?? '');
    const t = String(type ?? '');
    const i = String(itemId ?? '');
    const data = await getUlamaMetadata(s);
    const name = data?.name || `الشيخ ${s}`;
    const label = TYPE_LABELS[t] || 'محتوى';
    return baseMetadata({
        title: `${label} رقم ${i} - ${name}`,
        description: `${label} للشيخ ${name} على منصة فردوس.`,
        url: `/ulama/${s}/${t}/${i}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
