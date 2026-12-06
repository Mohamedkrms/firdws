import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/AdminUlama';
import AdminRoute from '@/components/AdminRoute';

export const metadata = {
    title: "إدارة العلماء",
    description: "إدارة العلماء والمحتوى.",
};

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <AdminRoute>
                <View />
            </AdminRoute>
        </Suspense>
    );
}
