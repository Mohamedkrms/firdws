import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import { SunnahBook as View } from '@/views/Sunnah';
import { baseMetadata } from '@/lib/seo';
import { getBookById } from '@/utils/sunnahData';

export async function generateMetadata({ params }) {
    const { bookId } = await params;
    const b = String(bookId ?? '');
    const book = getBookById(b);
    const name = book?.name || `كتاب ${b}`;
    return baseMetadata({
        title: `${name} - أحاديث نبوية شريفة`,
        description: book?.description
            ? `${name}: ${book.description}. تصفح الأحاديث النبوية الشريفة على منصة فردوس.`
            : `تصفح أحاديث ${name} من الكتب الستة على منصة فردوس.`,
        keywords: `${name}, أحاديث نبوية, السنة النبوية, الكتب الستة, حديث شريف`,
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
