import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api';

const AssetList = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const response = await api.get('/assets');
            setAssets(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching assets:', error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this asset?')) {
            try {
                await api.delete(`/assets/${id}`);
                setAssets(assets.filter(asset => asset._id !== id));
            } catch (error) {
                console.error('Error deleting asset:', error);
            }
        }
    };

    const filteredAssets = assets.filter(asset =>
        asset.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.km_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.classification?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Asset Management</h2>
                    <p className="text-slate-500 text-sm mt-1">Manage and track all your organization's assets</p>
                </div>
                <Link
                    to="/assets/new"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors shadow-sm text-sm font-medium"
                >
                    <Plus size={18} />
                    <span>Add New Asset</span>
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex gap-4 bg-white">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search assets by name, ID, or type..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 w-full rounded-md border border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                        />
                    </div>
                    <button className="px-4 py-2 border border-slate-200 rounded-md flex items-center gap-2 text-slate-600 hover:bg-slate-50 text-sm font-medium transition-colors">
                        <Filter size={16} />
                        <span>Filter</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 font-medium">KM Number</th>
                                <th className="px-6 py-3 font-medium">Description</th>
                                <th className="px-6 py-3 font-medium">Classification</th>
                                <th className="px-6 py-3 font-medium">Location</th>
                                <th className="px-6 py-3 font-medium">Status</th>
                                <th className="px-6 py-3 font-medium">Value</th>
                                <th className="px-6 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            <p>Loading assets...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredAssets.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                                        <p className="text-lg font-medium text-slate-700">No assets found</p>
                                        <p className="text-sm">Try adjusting your search or add a new asset.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredAssets.map((asset) => (
                                    <tr key={asset._id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4 font-medium text-slate-900">{asset.km_number}</td>
                                        <td className="px-6 py-4 text-slate-700">{asset.description}</td>
                                        <td className="px-6 py-4 text-slate-600">{asset.classification}</td>
                                        <td className="px-6 py-4 text-slate-600">{asset.location}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${asset.current_status === 'In Use' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                                asset.current_status === 'In Storage' ? 'bg-slate-100 text-slate-700 border border-slate-200' :
                                                    asset.current_status === 'Under Repair' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                        'bg-red-50 text-red-700 border border-red-100'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${asset.current_status === 'In Use' ? 'bg-blue-500' :
                                                    asset.current_status === 'In Storage' ? 'bg-slate-500' :
                                                        asset.current_status === 'Under Repair' ? 'bg-amber-500' :
                                                            'bg-red-500'
                                                    }`}></span>
                                                {asset.current_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-700">₹{asset.purchase_value?.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 hover:bg-slate-200 rounded-md text-slate-500 transition-colors">
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(asset._id)}
                                                    className="p-1.5 hover:bg-red-50 rounded-md text-red-500 transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Placeholder */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
                    <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">1</span> to <span className="font-medium text-slate-900">{filteredAssets.length}</span> of <span className="font-medium text-slate-900">{filteredAssets.length}</span> results</p>
                    <div className="flex gap-2">
                        <button className="p-1 rounded border border-slate-300 bg-white text-slate-400 disabled:opacity-50" disabled>
                            <ChevronLeft size={16} />
                        </button>
                        <button className="p-1 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetList;
