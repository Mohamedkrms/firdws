import { Suspense } from 'react';
import { SunnahSection as View } from '@/views/Sunnah';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
