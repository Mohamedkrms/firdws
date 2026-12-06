import { Suspense } from 'react';
import View from '@/views/Search';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
