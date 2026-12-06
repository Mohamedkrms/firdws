'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';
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
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground font-changa rtl">
            <Navbar />
            <div className="flex flex-1">
                <Sidebar />
                <div className="flex flex-col flex-1 min-w-0">
                    <main className="flex-grow">{children}</main>
                    <Footer />
                </div>
            </div>
            <AudioPlayerWrapper />
        </div>
    );
}
