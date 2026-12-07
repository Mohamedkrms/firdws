import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Privacy';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'سياسة الخصوصية',
        description:
            'سياسة الخصوصية الخاصة بمنصة فردوس وكيفية جمع واستخدام وحماية بيانات المستخدمين.',
        url: '/privacy',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
