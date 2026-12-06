import { Suspense } from 'react';
import View from '@/views/Quran';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
