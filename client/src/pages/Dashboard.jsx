import React, { useState, useEffect } from 'react';
import {
    Users,
    Box,
    AlertCircle,
    TrendingUp,
    ArrowUpRight,
    DollarSign
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import api from '../api';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{value}</h3>
            </div>
            <div className={`p-2.5 rounded-lg ${color.replace('bg-', 'bg-opacity-10 text-').replace('500', '600')}`}>
                <Icon size={22} />
            </div>
        </div>
        {trend && (
            <div className="mt-4 flex items-center gap-2 text-sm">
                <span className="text-emerald-600 flex items-center font-medium bg-emerald-50 px-1.5 py-0.5 rounded">
                    <ArrowUpRight size={14} className="mr-1" />
                    {trend}
                </span>
                <span className="text-slate-400">vs last month</span>
            </div>
        )}
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalAssets: 0,
        totalValue: 0,
        pendingRequests: 0,
        checkedOutAssets: 0
    });
    const [chartData, setChartData] = useState({
        assetsByStatus: [],
        assetsByClassification: [],
        assetsByLocation: []
    });
    const [recentVerifications, setRecentVerifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const response = await api.get('/dashboard/stats');
            const data = response.data;

            // Set summary stats
            setStats({
                totalAssets: data.summary.totalAssets || 0,
                totalValue: data.summary.totalValue || 0,
                pendingRequests: data.summary.pendingRequests || 0,
                checkedOutAssets: data.summary.checkedOutAssets || 0
            });

            // Transform chart data
            const statusData = data.assetsByStatus.map(item => ({
                name: item._id || 'Unknown',
                value: item.count,
                color: getStatusColor(item._id)
            }));

            const classificationData = data.assetsByClassification.map(item => ({
                name: item._id || 'Uncategorized',
                value: item.count
            }));

            const locationData = data.assetsByLocation.map(item => ({
                name: item._id || 'Unknown',
                value: item.count
            }));

            setChartData({
                assetsByStatus: statusData,
                assetsByClassification: classificationData,
                assetsByLocation: locationData
            });

            setRecentVerifications(data.recentVerifications || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Set default values on error
            setStats({
                totalAssets: 0,
                totalValue: 0,
                pendingRequests: 0,
                checkedOutAssets: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'In Use': '#3b82f6',
            'In Storage': '#64748b',
            'Under Repair': '#f59e0b',
            'Disposed': '#ef4444',
            'Lost': '#dc2626',
            'Sold': '#10b981'
        };
        return colors[status] || '#94a3b8';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Assets"
                    value={stats.totalAssets.toLocaleString()}
                    icon={Box}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Total Value"
                    value={`₹${stats.totalValue.toLocaleString()}`}
                    icon={DollarSign}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="Checked Out"
                    value={stats.checkedOutAssets}
                    icon={Users}
                    color="bg-indigo-500"
                />
                <StatCard
                    title="Pending Requests"
                    value={stats.pendingRequests}
                    icon={AlertCircle}
                    color="bg-amber-500"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Asset Status Chart */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-800 mb-6">Asset Status Distribution</h3>
                    {chartData.assetsByStatus.length > 0 ? (
                        <>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData.assetsByStatus}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {chartData.assetsByStatus.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex flex-wrap justify-center gap-4 mt-4">
                                {chartData.assetsByStatus.map((item) => (
                                    <div key={item.name} className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-sm text-slate-600 font-medium">{item.name} ({item.value})</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="h-80 flex items-center justify-center text-slate-400">
                            No data available
                        </div>
                    )}
                </div>

                {/* Classification Chart */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-800 mb-6">Assets by Classification</h3>
                    {chartData.assetsByClassification.length > 0 ? (
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData.assetsByClassification}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 12 }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-80 flex items-center justify-center text-slate-400">
                            No data available
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Verifications Table */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-slate-800">Recent Verifications</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 font-medium">Asset</th>
                                <th className="px-6 py-3 font-medium">Verified By</th>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentVerifications.length > 0 ? (
                                recentVerifications.map((verification) => (
                                    <tr key={verification._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">
                                            {verification.asset_id?.km_number || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4">{verification.verified_by?.name || 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            {new Date(verification.verification_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${verification.physical_status === 'Found'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                    : 'bg-red-50 text-red-700 border-red-100'
                                                }`}>
                                                {verification.physical_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                        No recent verifications
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
