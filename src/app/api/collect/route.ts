import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { createHash } from 'crypto';

function getAnonymousSessionId(ip: string, ua: string) {
    const salt = new Date().toISOString().split('T')[0] + (process.env.ANALYTICS_SALT || 'default_salt');
    return createHash('sha256').update(salt + ip + ua).digest('hex').substring(0, 16);
}

function parseDevice(ua: string) {
    if (/mobile/i.test(ua)) return 'mobile';
    if (/tablet/i.test(ua)) return 'tablet';
    return 'desktop';
}

export async function POST(req: NextRequest) {
    try {
        const { path, referer, country, ua } = await req.json();
        const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

        const sessionId = getAnonymousSessionId(ip, ua);
        const deviceType = parseDevice(ua);

        const client = await clientPromise;
        const db = client.db('analytics');

        await db.collection('page_views').insertOne({
            timestamp: new Date(),
            metadata: {
                path,
                referrer: referer || 'Direct',
                country: country || 'Unknown',
                deviceType,
                browserFamily: ua.substring(0, 100), // Trim long UA strings
                sessionId
            }
        });

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('[Analytics] Failed to record:', err);
        return NextResponse.json({ error: 'Failed to record analytics' }, { status: 500 });
    }
}
