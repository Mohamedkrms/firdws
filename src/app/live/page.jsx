import { Suspense } from 'react';
import View from '@/views/Live';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
