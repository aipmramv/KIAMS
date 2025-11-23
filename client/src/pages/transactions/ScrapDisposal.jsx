import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ChevronLeft, ChevronDown, ChevronRight, Package, Trash2 } from 'lucide-react';
import api from '../../api';

const ScrapDisposal = () => {
    const [disposals, setDisposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRows, setExpandedRows] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await api.get('/scrap-disposals');
            setDisposals(response.data);
        } catch (error) {
            console.error('Error fetching disposals:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleRow = (id) => {
        setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const filteredItems = disposals.filter(item =>
        item.disposal_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.asset_id?.km_number?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status) => {
        const colors = {
            'Pending Approval': 'bg-yellow-50 text-yellow-700 border-yellow-200',
            'Approved': 'bg-blue-50 text-blue-700 border-blue-200',
            'Disposed': 'bg-green-50 text-green-700 border-green-200',
            'Cancelled': 'bg-red-50 text-red-700 border-red-200'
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
                        <h2 className="text-2xl font-bold text-slate-800">Scrap Disposal</h2>
                        <p className="text-slate-500 text-sm mt-1">Asset disposal and write-off management</p>
                    </div>
                </div>
                <Link
                    to="/transactions/disposal/new"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors shadow-sm text-sm font-medium"
                >
                    <Plus size={18} />
                    <span>New Disposal</span>
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex gap-4 bg-white">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search disposals..."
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
                                <th className="px-6 py-3 font-medium">Disposal #</th>
                                <th className="px-6 py-3 font-medium">Assets</th>
                                <th className="px-6 py-3 font-medium">Type</th>
                                <th className="px-6 py-3 font-medium">Book Value</th>
                                <th className="px-6 py-3 font-medium">Disposal Value</th>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="7" className="px-6 py-12 text-center">Loading...</td></tr>
                            ) : filteredItems.length === 0 ? (
                                <tr><td colSpan="7" className="px-6 py-12 text-center">No disposals found</td></tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <React.Fragment key={item._id}>
                                        <tr className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900">{item.disposal_number}</td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => toggleRow(item._id)}
                                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                                                >
                                                    {expandedRows[item._id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                                    <Package size={16} />
                                                    {item.assets?.length || 0} Assets
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">{item.disposal_type}</td>
                                            <td className="px-6 py-4 text-slate-600">
                                                ${item.book_value?.toLocaleString() || '0'}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                ${item.disposal_value?.toLocaleString() || '0'}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {new Date(item.disposal_date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </tr>
                                        {expandedRows[item._id] && (
                                            <tr className="bg-slate-50/50">
                                                <td colSpan="7" className="px-6 py-4">
                                                    <div className="bg-white border border-slate-200 rounded-lg p-4">
                                                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Disposed Assets</h4>
                                                        <div className="grid gap-2">
                                                            {item.assets?.map((asset, idx) => (
                                                                <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-100 text-sm">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-8 h-8 bg-red-100 text-red-600 rounded flex items-center justify-center font-medium text-xs">
                                                                            {idx + 1}
                                                                        </div>
                                                                        <div>
                                                                            <div className="font-medium text-slate-900">{asset.description}</div>
                                                                            <div className="text-xs text-slate-500">{asset.km_number}</div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                                                        <Trash2 size={14} />
                                                                        <span>{asset.status}</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ScrapDisposal;
