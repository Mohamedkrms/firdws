import { Suspense } from 'react';
import View from '@/views/Forum';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
