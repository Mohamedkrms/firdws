import { Suspense } from 'react';
import PageLoader from '@/components/PageLoader';
import View from '@/views/Athkar';
import { baseMetadata } from '@/lib/seo';
import ADHKAR_DATA from '@/assets/adhkar.json';

function findCategory(raw) {
    const id = String(raw ?? '');
    let decoded = id;
    try {
        decoded = decodeURIComponent(id);
    } catch {
        // keep raw
    }
    const list = Array.isArray(ADHKAR_DATA) ? ADHKAR_DATA : Object.values(ADHKAR_DATA);
    return list.find((c) => c.category === decoded || c.category === id) || null;
}

export async function generateMetadata({ params }) {
    const { categoryId } = await params;
    const raw = String(categoryId ?? '');
    const cat = findCategory(categoryId);
    const name = cat?.category || raw;
    return baseMetadata({
        title: `${name}`,
        description: `أذكار وأدعية ${name} مكتوبة للمسلم من منصة فردوس، مع إمكانية الاستماع.`,
        keywords: `${name}, أذكار, أدعية, أذكار المسلم, فردوس`,
        url: `/athkar/${raw}`,
    });
}

export default function Page() {
    return (
        <Suspense fallback={<PageLoader />}>
            <View />
        </Suspense>
    );
}
