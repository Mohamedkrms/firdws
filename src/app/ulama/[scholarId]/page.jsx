import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Ulama';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { scholarId } = await params;
    const id = String(scholarId ?? '');
    return baseMetadata({
        title: `الشيخ ${id}`,
        description: `صفحة الشيخ ${id} وم contenidoه على منصة فردوس.`,
        url: `/ulama/${id}`,
        type: 'profile',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
