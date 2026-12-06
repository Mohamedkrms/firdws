import { Suspense } from 'react';
import View from '@/views/Listen';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
