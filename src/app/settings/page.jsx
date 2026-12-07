import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Settings';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'الإعدادات',
        description:
            'إعدادات حساب المستخدم وتخصيص تجربة الاستخدام في منصة فردوس.',
        url: '/settings',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
