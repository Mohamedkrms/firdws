import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/UlamaItem';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { scholarId, type, itemId } = await params;
    const s = String(scholarId ?? '');
    const t = String(type ?? '');
    const i = String(itemId ?? '');
    return baseMetadata({
        title: `عنصر ${i} - ${s}`,
        description: `عنصر ${i} من محتوى ${t} للشيخ ${s} على منصة فردوس.`,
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
