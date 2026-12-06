import './globals.css';
import Providers from '@/components/Providers';
import AppShell from '@/components/AppShell';

export const metadata = {
    metadataBase: new URL('https://firdws.com'),
    applicationName: 'فردوس',
    icons: {
        icon: '/favicon.png',
    },
};

export const viewport = {
    themeColor: '#0f172a',
};

export default function RootLayout({ children }) {
    return (
        <html lang="ar" dir="rtl">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link rel="dns-prefetch" href="https://api.quran.com" />
                <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Changa:wght@400;500;600;700&family=Amiri:wght@400;700&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body>
                <Providers>
                    <AppShell>{children}</AppShell>
                </Providers>
            </body>
        </html>
    );
}
