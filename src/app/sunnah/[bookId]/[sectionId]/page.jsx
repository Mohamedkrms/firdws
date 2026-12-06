import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import { SunnahSection as View } from '@/views/Sunnah';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { bookId, sectionId } = await params;
    const b = String(bookId ?? '');
    const s = String(sectionId ?? '');
    return baseMetadata({
        title: `القسم ${s} من كتاب ${b}`,
        description: `أحاديث القسم ${s} من كتاب ${b} في السنة النبوية على منصة فردوس.`,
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
