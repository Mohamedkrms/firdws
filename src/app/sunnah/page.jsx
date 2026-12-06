import { Suspense } from 'react';
import { SunnahHome as View } from '@/views/Sunnah';

export default function Page() {
    return (
        <Suspense fallback={null}>
            <View />
        </Suspense>
    );
}
