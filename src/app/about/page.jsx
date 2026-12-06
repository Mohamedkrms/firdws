import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/About';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'عن فردوس',
        description:
            'تعرف على منصة فردوس الإسلامية، منصة شاملة لقراءة القرآن الكريم والاستماع لقراء القرآن وتصفح السنة النبوية والكتب الإسلامية والمدونة.',
        url: '/about',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
