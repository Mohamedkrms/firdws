import { Suspense } from 'react';
import View from '@/views/ListenSurah';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
