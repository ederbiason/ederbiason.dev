"use client";

import { useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';
import { Header } from '@/components/Header';

export interface DashboardData {
    totalVisits: number;
    uniqueSessions: number;
    topPages: { _id: string; views: number }[];
    deviceDistribution: { _id: string; count: number }[];
    dailyTraffic: { date: string; views: number }[];
}

export default function DashboardClient({ data }: { data: DashboardData }) {
    const formattedTraffic = useMemo(() => {
        return data.dailyTraffic.map((d) => ({
            date: new Date(d.date).toLocaleDateString(),
            views: d.views
        }));
    }, [data.dailyTraffic]);

    return (
        <div className="min-h-screen bg-background text-titleColor pb-8 pt-24 md:pt-32">
            <Header isDashboard />
            <div className="max-w-6xl mx-auto space-y-8 px-4">
                <header>
                    <h1 className="text-3xl font-bold tracking-tight text-titleColor">Analytics Dashboard</h1>
                    <p className="text-textColor mt-2">Private access for Eder Biason</p>
                </header>

                {/* Global Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-background shadow-md shadow-black/10 p-6 rounded-lg border border-borderColor">
                        <h3 className="text-sm font-medium text-textColor">Total Page Views</h3>
                        <p className="text-3xl font-semibold mt-2">{data.totalVisits}</p>
                    </div>
                    <div className="bg-background shadow-md shadow-black/10 p-6 rounded-lg border border-borderColor">
                        <h3 className="text-sm font-medium text-textColor">Unique Sessions</h3>
                        <p className="text-3xl font-semibold mt-2">{data.uniqueSessions}</p>
                    </div>
                </div>

                {/* Traffic Chart */}
                <div className="bg-background shadow-md shadow-black/10 p-6 rounded-lg border border-borderColor">
                    <h2 className="text-lg font-semibold mb-4">Traffic over Time (30 Days)</h2>
                    <div className="h-[300px] w-full min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%" minHeight={300} minWidth={100}>
                            <LineChart data={formattedTraffic}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis
                                    dataKey="date"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6B7280' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#6B7280' }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="views"
                                    stroke="#3B82F6"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Pages */}
                    <div className="bg-background shadow-md shadow-black/10 p-6 rounded-lg border border-borderColor">
                        <h2 className="text-lg font-semibold mb-4">Top Pages</h2>
                        <div className="space-y-4">
                            {data.topPages.map((page, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <span className="text-textColor truncate mr-4">{page._id}</span>
                                    <span className="font-medium">{page.views}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Device Distribution */}
                    <div className="bg-background shadow-md shadow-black/10 p-6 rounded-lg border border-borderColor">
                        <h2 className="text-lg font-semibold mb-4">Device Distribution</h2>
                        <div className="h-[250px] w-full min-h-[250px]">
                            <ResponsiveContainer width="100%" height="100%" minHeight={250} minWidth={100}>
                                <BarChart data={data.deviceDistribution} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="_id" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 13 }} width={80} />
                                    <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                    <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
