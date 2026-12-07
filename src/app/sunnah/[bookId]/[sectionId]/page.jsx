import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import { SunnahSection as View } from '@/views/Sunnah';
import { baseMetadata } from '@/lib/seo';
import { getBookById, getSectionName } from '@/utils/sunnahData';

export async function generateMetadata({ params }) {
    const { bookId, sectionId } = await params;
    const b = String(bookId ?? '');
    const s = String(sectionId ?? '');
    const book = getBookById(b);
    const bookName = book?.name || `كتاب ${b}`;
    const sectionName = getSectionName(b, Number(s));
    return baseMetadata({
        title: `${sectionName} - ${bookName}`,
        description: `أحاديث ${sectionName} من ${bookName} في السنة النبوية الشريفة على منصة فردوس.`,
        keywords: `${sectionName}, ${bookName}, أحاديث نبوية, السنة النبوية`,
        url: `/sunnah/${b}/${s}`,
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
