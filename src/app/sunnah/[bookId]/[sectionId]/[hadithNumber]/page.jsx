import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/SunnahHadith';
import { baseMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const { bookId, sectionId, hadithNumber } = await params;
    const b = String(bookId ?? '');
    const s = String(sectionId ?? '');
    const h = String(hadithNumber ?? '');
    return baseMetadata({
        title: `الحديث رقم ${h}`,
        description: `الحديث رقم ${h} من القسم ${s} في كتاب ${b} من السنة النبوية.`,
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
