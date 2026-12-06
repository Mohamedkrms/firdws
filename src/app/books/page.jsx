import { Suspense } from 'react';
import View from '@/views/Books';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
