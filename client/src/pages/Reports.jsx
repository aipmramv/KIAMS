import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, Download, Filter } from 'lucide-react';

const Reports = () => {
    const [reportType, setReportType] = useState('assets'); // 'assets' or 'audit'

    // Mock Data for visualization
    const assetStatusData = [
        { name: 'In Use', value: 45, color: '#3b82f6' },
        { name: 'In Storage', value: 20, color: '#64748b' },
        { name: 'Under Repair', value: 10, color: '#f59e0b' },
        { name: 'Disposed', value: 5, color: '#ef4444' },
    ];

    const departmentData = [
        { name: 'IT', assets: 120 },
        { name: 'HR', assets: 45 },
        { name: 'Finance', assets: 30 },
        { name: 'Operations', assets: 85 },
        { name: 'R&D', assets: 60 },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Reports</h2>
                    <p className="text-slate-500 text-sm mt-1">Generate and view system reports</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors">
                        <Filter size={16} /> Filter
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm transition-colors shadow-sm">
                        <Download size={16} /> Export PDF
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <h3 className="text-lg font-semibold text-slate-800 mb-6">Asset Status Distribution</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={assetStatusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {assetStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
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
                                <BarChart data={departmentData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                                    <Bar dataKey="assets" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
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
