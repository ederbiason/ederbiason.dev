import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
    const url = req.nextUrl;

    // Auth for Dashboard
    const dashboardPath = process.env.NEXT_PUBLIC_DASHBOARD_ROUTE || process.env.DASHBOARD_SECRET_ROUTE || '/secret-admin-analytics';

    // Only intercept requests destined to the dashboard route
    if (url.pathname.startsWith(dashboardPath.replace(/['"]/g, ''))) {
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            return new NextResponse('Authentication Required', {
                status: 401,
                headers: { 'WWW-Authenticate': 'Basic realm="Secure Dashboard"' }
            });
        }

        const base64Str = authHeader.split(' ')[1] || '';
        const auth = Buffer.from(base64Str, 'base64').toString().split(':');
        const user = auth[0];
        const pass = auth.slice(1).join(':');

        if (user !== process.env.DASHBOARD_USER || pass !== process.env.DASHBOARD_PASS) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        return NextResponse.next();
    }
}
