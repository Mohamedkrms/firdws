import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/AdminDashboard';
import AdminRoute from '@/components/AdminRoute';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'لوحة التحكم',
        description:
            'لوحة إدارة منصة فردوس للمشرفين فقط.',
        url: '/admin',
        noindex: true,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <AdminRoute>
                <View />
            </AdminRoute>
        </Suspense>
    );
}
