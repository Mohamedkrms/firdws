import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/BookDetails';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { id } = await params;
    const bookId = String(id ?? '');
    return baseMetadata({
        title: `كتاب ${bookId}`,
        description: `تفاصيل كتاب ${bookId} من المكتبة الإسلامية على منصة فردوس.`,
        url: `/books/${bookId}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
