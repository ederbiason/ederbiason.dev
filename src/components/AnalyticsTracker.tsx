"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function AnalyticsTracker() {
    const pathname = usePathname();

    useEffect(() => {
        if (!pathname || pathname.startsWith(process.env.NEXT_PUBLIC_DASHBOARD_ROUTE || '/secret')) return;

        fetch('/api/collect', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                path: pathname,
                referer: document.referrer || 'Direct',
                ua: navigator.userAgent
            })
        }).catch(() => { });
    }, [pathname]);

    return null;
}
