'use client';

// Same-origin '/api' by default in production (Next.js route handler).
// Override with NEXT_PUBLIC_API_URL only if hosting the API on a separate domain.
const envUrl = process.env.NEXT_PUBLIC_API_URL;
export const API_URL =
    envUrl !== undefined && envUrl !== ''
        ? envUrl.replace(/\/+$/, '')
        : '';
