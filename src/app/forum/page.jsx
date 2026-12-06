import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Forum';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'المنتدى',
        description:
            'المنتدى الإسلامي لمناقشة العلوم الشرعية والقرآن والسنة مع miembros مجتمع فردوس.',
        url: '/forum',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
