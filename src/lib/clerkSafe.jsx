'use client';

// Safe Clerk wrapper: uses full @clerk/clerk-react when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set,
// and gracefully runs in guest mode when running locally without a Clerk key.
import * as Clerk from '@clerk/clerk-react';

export const CLERK_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';
export const isClerkEnabled = Boolean(CLERK_PUBLISHABLE_KEY && !CLERK_PUBLISHABLE_KEY.startsWith('pk_test_...'));

export function SafeClerkProvider({ children }) {
    if (!isClerkEnabled) return children;
    return (
        <Clerk.ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} afterSignOutUrl="/" localization="ar-SA">
            {children}
        </Clerk.ClerkProvider>
    );
}

export function useUser() {
    if (!isClerkEnabled) {
        return { user: null, isLoaded: true, isSignedIn: false };
    }
    return Clerk.useUser();
}

export function SignedIn({ children }) {
    if (!isClerkEnabled) return null;
    return <Clerk.SignedIn>{children}</Clerk.SignedIn>;
}

export function SignedOut({ children }) {
    if (!isClerkEnabled) return children;
    return <Clerk.SignedOut>{children}</Clerk.SignedOut>;
}

export function SignInButton({ children, ...props }) {
    if (!isClerkEnabled) {
        return (
            <span
                onClick={(e) => {
                    e.preventDefault();
                    alert('لتفعيل تسجيل الدخول، أضف مفتاح NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY في ملف .env.local');
                }}
                style={{ display: 'inline-flex', cursor: 'pointer' }}
            >
                {children}
            </span>
        );
    }
    return <Clerk.SignInButton {...props}>{children}</Clerk.SignInButton>;
}

export function UserButton(props) {
    if (!isClerkEnabled) return null;
    return <Clerk.UserButton {...props} />;
}

export function UserProfile(props) {
    if (!isClerkEnabled) return null;
    return <Clerk.UserProfile {...props} />;
}
