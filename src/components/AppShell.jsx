'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
import RouteProgress from '@/components/RouteProgress';
import { useAudio } from '@/context/AudioContext';

const AudioPlayer = dynamic(() => import('@/components/AudioPlayer'), { ssr: false });

function AudioPlayerWrapper() {
    const { currentAudio } = useAudio();
    if (!currentAudio) return null;
    return (
        <Suspense fallback={null}>
            <AudioPlayer />
        </Suspense>
    );
}

export default function AppShell({ children }) {
    const pathname = usePathname();

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground font-changa rtl">
            <RouteProgress />
            <Navbar />
            <div className="flex flex-1">
                <Sidebar />
                <div className="flex flex-col flex-1 min-w-0">
                    <main className="flex-grow flex flex-col">
                        <div key={pathname} className="page-enter flex-1 flex flex-col">
                            {children}
                        </div>
                    </main>
                    <Footer />
                </div>
            </div>
            <AudioPlayerWrapper />
        </div>
    );
}
