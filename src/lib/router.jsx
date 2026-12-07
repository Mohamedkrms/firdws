'use client';

// Compatibility layer: keeps the existing react-router-dom API surface while
// delegating navigation to the Next.js App Router.
import { useCallback, useMemo } from 'react';
import NextLink from 'next/link';
import {
    usePathname,
    useRouter,
    useParams as useNextParams,
    useSearchParams as useNextSearchParams,
} from 'next/navigation';

export function Link({ to, href, replace = false, state, ...props }) {
    return <NextLink href={to ?? href ?? '#'} replace={replace} {...props} />;
}

export function useParams() {
    return useNextParams();
}

export function useNavigate() {
    const router = useRouter();

    return useCallback(
        (target, options = {}) => {
            if (typeof target === 'number') {
                if (target < 0) router.back();
                else router.forward();
                return;
            }
            if (options.replace) router.replace(target);
            else router.push(target);
        },
        [router]
    );
}

export function useLocation() {
    const pathname = usePathname();

    // Note: intentionally avoids useSearchParams here because this hook is used
    // by persistent layout components, which are not inside a Suspense boundary.
    return useMemo(
        () => ({
            pathname: pathname || '/',
            search: typeof window !== 'undefined' ? window.location.search : '',
            hash: typeof window !== 'undefined' ? window.location.hash : '',
        }),
        [pathname]
    );
}

export function useSearchParams() {
    const searchParams = useNextSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const setSearchParams = useCallback(
        (next, options = {}) => {
            const current = new URLSearchParams(searchParams.toString());
            const resolved =
                typeof next === 'function' ? next(current) : next instanceof URLSearchParams ? next : new URLSearchParams(next);
            const query = resolved.toString();
            const url = query ? `${pathname}?${query}` : pathname;

            if (options.replace) router.replace(url);
            else router.push(url);
        },
        [searchParams, router, pathname]
    );

    return [searchParams, setSearchParams];
}
