import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/UlamaContent';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { scholarId, type } = await params;
    const s = String(scholarId ?? '');
    const t = String(type ?? '');
    return baseMetadata({
        title: `${s} - ${t}`,
        description: `محتوى ${t} للشيخ ${s} على منصة فردوس.`,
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
