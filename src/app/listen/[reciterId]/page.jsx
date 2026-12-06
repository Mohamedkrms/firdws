import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Listen';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { reciterId } = await params;
    const id = String(reciterId ?? '');
    return baseMetadata({
        title: `استماع القرآن بصوت ${id}`,
        description: `استمع إلى القرآن الكريم بصوت القارئ ${id} عبر منصة فردوس.`,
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
