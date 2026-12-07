/** Shared SEO metadata for Firdaws routes. */
export const DOMAIN = 'https://firdws.com';
export const SITE_NAME = 'فردوس';
export const DEFAULT_DESCRIPTION =
    'فردوس - منصة إسلامية شاملة لقراءة القرآن الكريم والاستماع لأكثر من 100 قارئ، تصفح الأحاديث النبوية من الكتب الستة، مكتبة كتب إسلامية، إذاعات قرآنية مباشرة، ومدونة إسلامية.';
export const DEFAULT_KEYWORDS =
    'فردوس, القرآن الكريم, السنة النبوية, استماع القرآن, قراءة القرآن اون لاين, تفسير القرآن, أحاديث نبوية, صحيحي البخاري ومسلم, كتب إسلامية, إذاعة القرآن الكريم, تلاوات خاشعة, قراء القرآن';

export function baseMetadata({
    title,
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    url = '/',
    type = 'website',
    image = '/logo.png',
    schema,
    noindex = false,
}) {
    const siteTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | القرآن الكريم والسنة النبوية`;
    const imageUrl = image && /^https?:\/\//.test(image) ? image : `${DOMAIN}${image || '/logo.png'}`;
    return {
        title: siteTitle,
        description,
        ...(keywords ? { keywords } : {}),
        ...(noindex ? { robots: 'noindex, nofollow' } : {}),
        alternates: { canonical: `${DOMAIN}${url}` },
        openGraph: {
            type,
            siteName: SITE_NAME,
            locale: 'ar_AR',
            url: `${DOMAIN}${url}`,
            title: siteTitle,
            description,
            images: [{ url: imageUrl, width: 1200, height: 630, alt: `${SITE_NAME} - القرآن الكريم` }],
        },
        twitter: {
            card: 'summary_large_image',
            site: SITE_NAME,
            title: siteTitle,
            description,
            images: [imageUrl],
        },
        ...(schema ? { other: { 'application/ld+json': JSON.stringify({ '@context': 'https://schema.org', ...schema }) } } : {}),
    };
}
