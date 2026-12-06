import { Suspense } from 'react';
import View from '@/views/Home';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
