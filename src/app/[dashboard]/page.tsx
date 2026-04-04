import clientPromise from '@/lib/mongodb';
import { notFound } from 'next/navigation';
import DashboardClient from '@/app/[dashboard]/DashboardClient';

export const metadata = {
    title: 'Secure Analytics Dashboard',
    robots: { index: false, follow: false }
};

async function getAnalyticsData() {
    const client = await clientPromise;
    const db = client.db('analytics');

    // Aggregation Pipelines for Dashboard Metrics
    const collections = db.collection('page_views');

    const totalVisits = await collections.countDocuments();

    const uniqueSessionsList = await collections.aggregate([
        { $group: { _id: '$metadata.sessionId' } },
        { $count: 'sessions' }
    ]).toArray() as { sessions: number }[];
    const uniqueSessions = uniqueSessionsList[0]?.sessions || 0;

    const topPagesPipeline = [
        { $group: { _id: '$metadata.path', views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 }
    ];

    const topPages = await collections.aggregate<{ _id: string; views: number }>(topPagesPipeline).toArray();

    const deviceDistribution = await collections.aggregate([
        { $group: { _id: '$metadata.deviceType', count: { $sum: 1 } } }
    ]).toArray() as { _id: string; count: number }[];

    const dailyTraffic = await collections.aggregate([
        {
            $group: {
                _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
                },
                views: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } },
        { $limit: 30 }
    ]).toArray() as { _id: string; views: number }[];

    return {
        totalVisits,
        uniqueSessions,
        topPages,
        deviceDistribution,
        dailyTraffic: dailyTraffic.map(d => ({ date: d._id, views: d.views }))
    };
}

export default async function DashboardPage({ params }: { params: Promise<{ dashboard: string }> }) {
    const p = await params;

    // The configured secret route without a leading slash
    const validRoute = (process.env.DASHBOARD_SECRET_ROUTE || '/secret-admin-analytics').replace(/^\//, '');

    if (p.dashboard !== validRoute) {
        notFound(); // Triggers Next.js 404 for any other path
    }

    const data = await getAnalyticsData();

    return <DashboardClient data={data!} />;
}
