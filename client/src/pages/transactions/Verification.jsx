import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ChevronLeft, ClipboardCheck } from 'lucide-react';
import api from '../../api';

const Verification = () => {
    const [verifications, setVerifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await api.get('/verifications');
            setVerifications(response.data);
        } catch (error) {
            console.error('Error fetching verifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredItems = verifications.filter(item =>
        item.verification_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.asset_id?.km_number?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getPhysicalStatusColor = (status) => {
        const colors = {
            'Found': 'bg-green-50 text-green-700 border-green-200',
            'Not Found': 'bg-red-50 text-red-700 border-red-200',
            'Damaged': 'bg-orange-50 text-orange-700 border-orange-200',
            'Missing': 'bg-red-50 text-red-700 border-red-200'
        };
        return colors[status] || 'bg-slate-50 text-slate-700 border-slate-200';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <Link to="/transactions" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                        <ChevronLeft size={20} />
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Verification / Audit</h2>
                        <p className="text-slate-500 text-sm mt-1">Physical asset verification and audit records</p>
                    </div>
                </div>
                <Link
                    to="/transactions/verification/new"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors shadow-sm text-sm font-medium"
                >
                    <Plus size={18} />
                    <span>New Verification</span>
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex gap-4 bg-white">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search verifications..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 w-full rounded-md border border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 font-medium">Verification #</th>
                                <th className="px-6 py-3 font-medium">Asset</th>
                                <th className="px-6 py-3 font-medium">Verified By</th>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Physical Status</th>
                                <th className="px-6 py-3 font-medium">Condition</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="px-6 py-12 text-center">Loading...</td></tr>
                            ) : filteredItems.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-12 text-center">No verifications found</td></tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">{item.verification_number}</td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium">{item.asset_id?.km_number || '-'}</div>
                                                <div className="text-xs text-slate-500">{item.asset_id?.description || ''}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">{item.verified_by?.name || '-'}</td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {new Date(item.verification_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-medium border ${getPhysicalStatusColor(item.physical_status)}`}>
                                                {item.physical_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{item.condition_verified?.name || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Verification;
