import { Suspense } from 'react';
import View from '@/views/AdminDashboard';
import AdminRoute from '@/components/AdminRoute';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <AdminRoute>
                <View />
            </AdminRoute>
        </Suspense>
    );
}
