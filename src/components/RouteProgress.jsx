'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

// Shows a thin orange bar while a client-side navigation is in flight.
export default function RouteProgress() {
    const pathname = usePathname();
    const [active, setActive] = useState(false);
    const startedAt = useRef(0);
    const prevPath = useRef(pathname);

    useEffect(() => {
        if (prevPath.current === pathname) return;
        prevPath.current = pathname;

        const elapsed = Date.now() - startedAt.current;
        const remaining = Math.max(0, 320 - elapsed);
        const timer = setTimeout(() => setActive(false), remaining);
        return () => clearTimeout(timer);
    }, [pathname]);

    useEffect(() => {
        const isInternal = (anchor) => {
            const href = anchor.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
            if (anchor.target === '_blank' || anchor.hasAttribute('download')) return false;
            try {
                const url = new URL(anchor.href, window.location.href);
                if (url.origin !== window.location.origin) return false;
                return !(url.pathname === window.location.pathname && url.search === window.location.search);
            } catch {
                return false;
            }
        };

        const start = () => {
            startedAt.current = Date.now();
            setActive(true);
        };

        const onClick = (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const anchor = event.target.closest?.('a');
            if (anchor && isInternal(anchor)) start();
        };

        document.addEventListener('click', onClick, true);
        window.addEventListener('popstate', start);
        return () => {
            document.removeEventListener('click', onClick, true);
            window.removeEventListener('popstate', start);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className={`fixed top-0 inset-x-0 z-[100] h-[3px] pointer-events-none transition-opacity duration-200 ${
                active ? 'opacity-100' : 'opacity-0'
            }`}
        >
            <div className={`h-full bg-gradient-to-l from-[#f97316] to-[#fb923c] ${active ? 'route-progress-bar' : ''}`} />
        </div>
    );
}
