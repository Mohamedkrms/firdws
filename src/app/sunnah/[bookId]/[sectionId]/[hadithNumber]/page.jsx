import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/SunnahHadith';
import { baseMetadata } from '@/lib/seo';
import { getBookById, getSectionName } from '@/utils/sunnahData';

export async function generateMetadata({ params }) {
    const { bookId, sectionId, hadithNumber } = await params;
    const b = String(bookId ?? '');
    const s = String(sectionId ?? '');
    const h = String(hadithNumber ?? '');
    const book = getBookById(b);
    const bookName = book?.name || `كتاب ${b}`;
    const sectionName = getSectionName(b, Number(s));
    return baseMetadata({
        title: `الحديث رقم ${h} - ${bookName}`,
        description: `الحديث النبوي رقم ${h} من ${sectionName} في ${bookName}، مع النص الكامل والشرح على منصة فردوس.`,
        keywords: `الحديث رقم ${h}, ${bookName}, ${sectionName}, أحاديث نبوية`,
        url: `/sunnah/${b}/${s}/${h}`,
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
