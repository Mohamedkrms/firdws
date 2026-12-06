import { Suspense } from 'react';
import View from '@/views/Ayah';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
