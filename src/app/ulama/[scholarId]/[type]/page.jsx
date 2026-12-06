import { Suspense } from 'react';
import View from '@/views/UlamaContent';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
