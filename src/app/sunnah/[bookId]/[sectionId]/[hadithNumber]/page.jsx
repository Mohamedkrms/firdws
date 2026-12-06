import { Suspense } from 'react';
import View from '@/views/SunnahHadith';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
