import NotFound from '@/views/NotFound';
import { baseMetadata } from '@/lib/seo';

export function generateMetadata() {
    return baseMetadata({
        title: 'الصفحة غير موجودة | 404',
        description:
            'عذراً، الصفحة التي تبحث عنها غير موجودة في منصة فردوس.',
        url: '/404',
        noindex: true,
    });
}

export default function NotFoundPage() {
    return <NotFound />;
}
