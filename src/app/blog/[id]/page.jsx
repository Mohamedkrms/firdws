import { Suspense } from 'react';
import View from '@/views/BlogPost';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
