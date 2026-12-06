import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Athkar';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { categoryId } = await params;
    const cat = String(categoryId ?? '');
    return baseMetadata({
        title: `أذكار ${cat}`,
        description: `أذكار وأدعية ${cat} للمسلم من منصة فردوس.`,
        url: `/athkar/${cat}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
