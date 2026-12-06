import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import { SunnahBook as View } from '@/views/Sunnah';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { bookId } = await params;
    const b = String(bookId ?? '');
    return baseMetadata({
        title: `كتاب ${b} | السنة النبوية`,
        description: `تصفح أحاديث كتاب ${b} من الكتب الستة على منصة فردوس.`,
        url: `/sunnah/${b}`,
        type: 'article',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
