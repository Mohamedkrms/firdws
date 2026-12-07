import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Ulama';
import { baseMetadata } from '@/lib/seo';
import { getUlamaMetadata } from '@/lib/serverMetadata';

export async function generateMetadata({ params }) {
    const { scholarId } = await params;
    const id = String(scholarId ?? '');
    const data = await getUlamaMetadata(id);
    const name = data?.name || `الشيخ ${id}`;
    return baseMetadata({
        title: name,
        description: data?.description || `صفحة ${name} ومحتواه من المقالات والدروس الصوتية والمرئية على منصة فردوس.`,
        keywords: `${name}, العلماء, المشايخ, دروس صوتية, محاضرات`,
        url: `/ulama/${id}`,
        type: 'profile',
        image: data?.image || undefined,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
