import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Download, Filter, Search } from 'lucide-react';
import api from '../api';
import { useToast } from '../context/ToastContext';

const Reports = () => {
    const { showToast } = useToast();
    const [reportType, setReportType] = useState('assets'); // 'assets' or 'audit'
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        statusStats: [],
        departmentStats: [],
        conditionStats: []
    });

    const [filters, setFilters] = useState({
        department: '',
        status: '',
        startDate: '',
        endDate: ''
    });

    const [masterData, setMasterData] = useState({
        departments: [],
        statuses: []
    });

    const [reportData, setReportData] = useState([]);
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchDashboardStats();
        fetchMasterData();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const response = await api.get('/reports/stats');
            setStats(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching stats:', error);
            setLoading(false);
        }
    };

    const fetchMasterData = async () => {
        try {
            const [deptRes, statusRes] = await Promise.all([
                api.get('/departments'),
                api.get('/statuses')
            ]);
            setMasterData({
                departments: deptRes.data,
                statuses: statusRes.data
            });
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleGenerateReport = async () => {
        setLoading(true);
        try {
            const response = await api.post('/reports/generate', filters);
            setReportData(response.data);
            showToast('Report generated successfully!', 'success');
        } catch (error) {
            console.error('Error generating report:', error);
            showToast('Failed to generate report.  Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (reportData.length === 0) return;

        // Simple CSV Export
        const headers = ['Asset Number', 'Description', 'Department', 'Status', 'Location', 'Custodian'];
        const csvContent = [
            headers.join(','),
            ...reportData.map(asset => [
                asset.asset_number,
                `"${asset.description}"`,
                asset.department?.name || '',
                asset.current_status?.name || '',
                asset.location?.name || '',
                asset.custodian || ''
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `asset_report_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Reports</h2>
                    <p className="text-slate-500 text-sm mt-1">Generate and view system reports</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-md font-medium text-sm transition-colors ${showFilters ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                    >
                        <Filter size={16} /> Filters
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={reportData.length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                </div>
            </div>

            {/* Report Tabs */}
            <div className="border-b border-slate-200">
                <div className="flex gap-6">
                    <button
                        onClick={() => setReportType('assets')}
                        className={`pb-3 text-sm font-medium transition-colors relative ${reportType === 'assets' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Asset Reports
                        {reportType === 'assets' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
                    </button>
                    <button
                        onClick={() => setReportType('audit')}
                        className={`pb-3 text-sm font-medium transition-colors relative ${reportType === 'audit' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Audit Reports
                        {reportType === 'audit' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
                    </button>
                </div>
            </div>

            {reportType === 'assets' && (
                <>
                    {/* Filters Section */}
                    {showFilters && (
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 animate-in slide-in-from-top-2">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                                    <select
                                        value={filters.department}
                                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                                    >
                                        <option value="">All Departments</option>
                                        {masterData.departments.map(d => (
                                            <option key={d._id} value={d._id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                                    <select
                                        value={filters.status}
                                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                                    >
                                        <option value="">All Statuses</option>
                                        {masterData.statuses.map(s => (
                                            <option key={s._id} value={s._id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={filters.startDate}
                                        onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                                    />
                                </div>
                                <div className="flex items-end gap-2">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                                        <input
                                            type="date"
                                            value={filters.endDate}
                                            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                                        />
                                    </div>
                                    <button
                                        onClick={handleGenerateReport}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
                                    >
                                        Generate
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                            <h3 className="text-lg font-semibold text-slate-800 mb-6">Asset Status Distribution</h3>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={stats.statusStats}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {stats.statusStats.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                            <h3 className="text-lg font-semibold text-slate-800 mb-6">Assets by Department</h3>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.departmentStats}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} />
                                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Data Table */}
                    {reportData.length > 0 && (
                        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                            <div className="p-4 border-b border-slate-200 bg-slate-50">
                                <h3 className="font-semibold text-slate-800">Generated Report Data ({reportData.length} records)</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Asset #</th>
                                            <th className="px-6 py-3 font-medium">Description</th>
                                            <th className="px-6 py-3 font-medium">Department</th>
                                            <th className="px-6 py-3 font-medium">Status</th>
                                            <th className="px-6 py-3 font-medium">Location</th>
                                            <th className="px-6 py-3 font-medium">Custodian</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reportData.map((asset) => (
                                            <tr key={asset._id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-slate-900">{asset.asset_number}</td>
                                                <td className="px-6 py-4">{asset.description}</td>
                                                <td className="px-6 py-4">{asset.department?.name || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium border border-blue-100">
                                                        {asset.current_status?.name || '-'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">{asset.location?.name || '-'}</td>
                                                <td className="px-6 py-4">{asset.custodian || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}

            {reportType === 'audit' && (
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="text-slate-400" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800">Audit Reports</h3>
                    <p className="text-slate-500 mt-2">Audit reporting module is currently under development.</p>
                </div>
            )}
        </div>
    );
};

export default Reports;
