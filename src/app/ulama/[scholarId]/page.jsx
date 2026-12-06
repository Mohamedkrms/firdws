import { Suspense } from 'react';
import View from '@/views/Ulama';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
