'use client';

import { SafeClerkProvider } from '@/lib/clerkSafe';
import { AudioProvider } from '@/context/AudioContext';

export default function Providers({ children }) {
    return (
        <SafeClerkProvider>
            <AudioProvider>{children}</AudioProvider>
        </SafeClerkProvider>
    );
}
