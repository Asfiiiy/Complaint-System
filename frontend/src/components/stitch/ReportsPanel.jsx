import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Users, AlertTriangle, TrendingUp, Star } from 'lucide-react';
import API_URL from '../../config';

const ReportsPanel = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/reports/statistics`);
            if (res.data.success) {
                setStats(res.data);
            }
        } catch (err) {
            console.error("Failed to fetch stats:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        window.open(`${API_URL}/api/reports/export`, '_blank');
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading reports...</div>;

    const { breaches, staffRatings } = stats || {};

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                        Performance Reports
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">SLA Compliance & Staff Feedback Metrics</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all text-sm"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 1. SLA Breaches Widget */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-rose-100 rounded-xl text-rose-600">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">SLA Breaches by Dept</h3>
                    </div>

                    <div className="space-y-4">
                        {breaches && breaches.length > 0 ? (
                            breaches.map((item, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <span className="w-32 text-xs font-bold text-slate-500 uppercase tracking-wider">{item.department}</span>
                                    <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-rose-500 rounded-full"
                                            style={{ width: `${Math.min(item._count.id * 10, 100)}%` }} // Simple scaling
                                        ></div>
                                    </div>
                                    <span className="text-sm font-bold text-rose-600">{item._count.id}</span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10 text-slate-400 font-medium bg-slate-50 rounded-2xl">
                                No breaches recorded! 🎉
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Staff Ratings Widget */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-amber-100 rounded-xl text-amber-600">
                            <Users className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Top Rated Staff</h3>
                    </div>

                    <div className="overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr>
                                    <th className="text-xs font-black uppercase tracking-wider text-slate-400 pb-4">Staff Member</th>
                                    <th className="text-xs font-black uppercase tracking-wider text-slate-400 pb-4 text-center">Avg Rating</th>
                                    <th className="text-xs font-black uppercase tracking-wider text-slate-400 pb-4 text-right">Reviews</th>
                                </tr>
                            </thead>
                            <tbody>
                                {staffRatings && staffRatings.length > 0 ? (
                                    staffRatings.map((staff, i) => (
                                        <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                                            <td className="py-4">
                                                <div className="font-bold text-slate-700">{staff.name}</div>
                                                <div className="text-[10px] uppercase text-slate-400 font-bold">{staff.department}</div>
                                            </td>
                                            <td className="py-4 text-center">
                                                <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-lg border border-amber-100">
                                                    <span className="font-black">{staff.avgRating.toFixed(1)}</span>
                                                    <Star className="w-3 h-3 fill-amber-500" />
                                                </div>
                                            </td>
                                            <td className="py-4 text-right">
                                                <span className="text-sm font-bold text-slate-400">{staff.totalRatings}</span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="text-center py-10 text-slate-400 font-medium">
                                            No ratings yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsPanel;
