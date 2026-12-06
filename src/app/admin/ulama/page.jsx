import { Suspense } from 'react';
import View from '@/views/AdminUlama';
import AdminRoute from '@/components/AdminRoute';

export const metadata = {
    title: "إدارة العلماء",
    description: "إدارة العلماء والمحتوى.",
};

export default function Page() {
    return (
        <Suspense fallback={null}>
            <AdminRoute>
                <View />
            </AdminRoute>
        </Suspense>
    );
}
