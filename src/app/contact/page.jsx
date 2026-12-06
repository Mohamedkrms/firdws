import { Suspense } from 'react';
import View from '@/views/Contact';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
