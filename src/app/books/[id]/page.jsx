import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/BookDetails';
import { baseMetadata } from '@/lib/seo';
import BOOKS_DATA from '@/components/Booksdata';

export async function generateMetadata({ params }) {
    const { id } = await params;
    const bookId = String(id ?? '');
    const book = BOOKS_DATA.find((b) => b.id === bookId);
    const title = book?.title || `كتاب ${bookId}`;
    const author = book?.author;
    return baseMetadata({
        title: author ? `${title} - ${author}` : title,
        description:
            book?.description ||
            `تفاصيل كتاب ${title} من المكتبة الإسلامية على منصة فردوس مع إمكانية القراءة والتحميل.`,
        keywords: `${title}${author ? `, ${author}` : ''}, كتب إسلامية, تحميل كتب, مكتبة إسلامية`,
        url: `/books/${bookId}`,
        image: book?.cover || '/logo.png',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
