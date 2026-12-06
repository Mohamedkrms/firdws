import { Suspense } from 'react';
import View from '@/views/About';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
