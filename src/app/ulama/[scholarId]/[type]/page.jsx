import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/UlamaContent';
import { baseMetadata } from '@/lib/seo';
import { getUlamaMetadata } from '@/lib/serverMetadata';

const TYPE_LABELS = { audio: 'دروس صوتية', video: 'دروس مرئية', article: 'مقالات', articles: 'مقالات', audios: 'دروس صوتية', videos: 'دروس مرئية' };

export async function generateMetadata({ params }) {
    const { scholarId, type } = await params;
    const s = String(scholarId ?? '');
    const t = String(type ?? '');
    const data = await getUlamaMetadata(s);
    const name = data?.name || `الشيخ ${s}`;
    const label = TYPE_LABELS[t] || t;
    return baseMetadata({
        title: `${label} - ${name}`,
        description: `${label} للشيخ ${name} على منصة فردوس.`,
        url: `/ulama/${s}/${t}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
