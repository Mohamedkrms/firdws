import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import { SunnahHome as View } from '@/views/Sunnah';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'السنة النبوية',
        description:
            'تصفح الأحاديث النبوية الشريفة من الكتب الستة وصحيح البخاري ومسلم وغيرها من كتب الحديث.',
        url: '/sunnah',
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
