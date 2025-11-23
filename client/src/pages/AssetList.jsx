import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus, Search, Filter, Trash2, Upload, FileDown,
    Eye, History, Image as ImageIcon, ChevronLeft, ChevronRight
} from 'lucide-react';
import api from '../api';
import BulkUploadModal from '../components/BulkUploadModal';
import ImageViewModal from '../components/ImageViewModal';
import AssetHistoryModal from '../components/AssetHistoryModal';

const AssetList = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [imageModalOpen, setImageModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);

    // Filter States
    const [filters, setFilters] = useState({
        department: '',
        location: '',
        classification: '',
        status: ''
    });

    const [masterData, setMasterData] = useState({
        departments: [],
        locations: [],
        classifications: [],
        statuses: []
    });

    useEffect(() => {
        // Debounce the fetchAssets call to avoid too many requests
        const handler = setTimeout(() => {
            fetchAssets();
        }, 300); // 300ms delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, filters]);

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchAssets = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (filters.department) params.append('department', filters.department);
            if (filters.location) params.append('location', filters.location);
            if (filters.classification) params.append('classification', filters.classification);
            if (filters.status) params.append('status', filters.status);

            const response = await api.get(`/assets?${params.toString()}`);
            setAssets(response.data);
        } catch (error) {
            console.error('Error fetching assets:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMasterData = async () => {
        try {
            const [deptRes, locRes, classRes, statRes] = await Promise.all([
                api.get('/departments'),
                api.get('/locations'),
                api.get('/classifications'),
                api.get('/statuses')
            ]);
            setMasterData({
                departments: deptRes.data,
                locations: locRes.data,
                classifications: classRes.data,
                statuses: statRes.data
            });
        } catch (err) {
            console.error("Error fetching master data for filters", err);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedAssets(assets.map(a => a._id));
        } else {
            setSelectedAssets([]);
        }
    };

    const handleSelectOne = (id) => {
        if (selectedAssets.includes(id)) {
            setSelectedAssets(selectedAssets.filter(aid => aid !== id));
        } else {
            setSelectedAssets([...selectedAssets, id]);
        }
    };

    const getStatusColor = (statusName) => {
        switch (statusName) {
            case 'In Use': return 'bg-blue-600 text-white';
            case 'Active': return 'bg-blue-600 text-white';
            case 'In Store': return 'bg-amber-100 text-amber-800';
            case 'In Storage': return 'bg-amber-100 text-amber-800';
            case 'Disposed': return 'bg-red-100 text-red-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    const filteredAssets = assets;

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Asset Management</h2>
                    <p className="text-slate-500 mt-1">Search, filter, manage, and report on all registered assets.</p>
                </div>
                <Link
                    to="/assets/new"
                    className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-md flex items-center gap-2 transition-colors shadow-sm font-medium"
                >
                    <Plus size={20} />
                    <span>Add New Asset</span>
                </Link>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
                <div className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by Asset No, KM No, Description, Serial No..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2.5 w-full rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none text-sm transition-all"
                        />
                    </div>
                    <button className="px-5 py-2.5 border border-slate-300 rounded-md flex items-center gap-2 text-slate-700 hover:bg-slate-50 font-medium transition-colors">
                        <Filter size={18} />
                        <span>Filters</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select
                        name="department"
                        value={filters.department}
                        onChange={handleFilterChange}
                        className="px-3 py-2.5 rounded-md border border-slate-300 text-sm text-slate-700 focus:border-blue-500 outline-none"
                    >
                        <option value="">All Departments</option>
                        {masterData.departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                    <select
                        name="location"
                        value={filters.location}
                        onChange={handleFilterChange}
                        className="px-3 py-2.5 rounded-md border border-slate-300 text-sm text-slate-700 focus:border-blue-500 outline-none"
                    >
                        <option value="">All Locations</option>
                        {masterData.locations.map(l => <option key={l._id} value={l._id}>{l.name}</option>)}
                    </select>
                    <select
                        name="classification"
                        value={filters.classification}
                        onChange={handleFilterChange}
                        className="px-3 py-2.5 rounded-md border border-slate-300 text-sm text-slate-700 focus:border-blue-500 outline-none"
                    >
                        <option value="">All Classifications</option>
                        {masterData.classifications.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="px-3 py-2.5 rounded-md border border-slate-300 text-sm text-slate-700 focus:border-blue-500 outline-none"
                    >
                        <option value="">All Statuses</option>
                        {masterData.statuses.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between bg-white p-2 rounded-lg">
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-500 font-medium ml-2">{selectedAssets.length} selected</span>
                    <button className="flex items-center gap-2 px-3 py-1.5 text-slate-600 hover:bg-slate-50 rounded-md text-sm font-medium transition-colors border border-transparent hover:border-slate-200">
                        <FileDown size={16} />
                        <span>Export Selected</span>
                    </button>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-black rounded-md text-sm font-medium transition-colors shadow-sm">
                        <Trash2 size={16} />
                        <span>Bulk Delete</span>
                    </button>
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-md text-sm font-medium transition-colors"
                    >
                        <Upload size={16} />
                        <span>Upload Excel</span>
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-4 w-10">
                                    <input
                                        type="checkbox"
                                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        onChange={handleSelectAll}
                                        checked={selectedAssets.length === assets.length && assets.length > 0}
                                    />
                                </th>
                                <th className="px-4 py-4">Asset No.</th>
                                <th className="px-4 py-4">KM No.</th>
                                <th className="px-4 py-4">Description</th>
                                <th className="px-4 py-4">Department</th>
                                <th className="px-4 py-4">Location</th>
                                <th className="px-4 py-4">Current Status</th>
                                <th className="px-4 py-4">Last Verified</th>
                                <th className="px-4 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            <p>Loading assets...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredAssets.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center text-slate-500">
                                        <p className="text-lg font-medium text-slate-700">No assets found</p>
                                        <p className="text-sm">Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredAssets.map((asset) => (
                                    <tr key={asset._id} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-4 py-4">
                                            <input
                                                type="checkbox"
                                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                checked={selectedAssets.includes(asset._id)}
                                                onChange={() => handleSelectOne(asset._id)}
                                            />
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-900">{asset.asset_number || '-'}</td>
                                        <td className="px-4 py-4 text-slate-600">{asset.km_number}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-slate-800">{asset.description}</span>
                                                <span className="text-xs text-slate-500">{asset.brand} {asset.model_number}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-slate-600">{asset.department?.name || '-'}</td>
                                        <td className="px-4 py-4 text-slate-600">{asset.location?.name || '-'}</td>
                                        <td className="px-4 py-4">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(asset.current_status?.name)}`}>
                                                {asset.current_status?.name || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-slate-600">
                                            {asset.verified_on ? new Date(asset.verified_on).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={() => { setSelectedAsset(asset); setImageModalOpen(true); }}
                                                    className="text-blue-500 hover:text-blue-700"
                                                    title="View Image"
                                                >
                                                    <ImageIcon size={18} />
                                                </button>
                                                <button
                                                    onClick={() => { setSelectedAsset(asset); setHistoryModalOpen(true); }}
                                                    className="text-amber-500 hover:text-amber-700"
                                                    title="History"
                                                >
                                                    <History size={18} />
                                                </button>
                                                <Link
                                                    to={`/assets/${asset._id}`}
                                                    className="flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                                                >
                                                    <Eye size={14} />
                                                    View/Edit
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
                    <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">1</span> to <span className="font-medium text-slate-900">{assets.length}</span> of <span className="font-medium text-slate-900">{assets.length}</span> results</p>
                    <div className="flex gap-2">
                        <button className="p-1.5 rounded border border-slate-300 bg-white text-slate-400 disabled:opacity-50" disabled>
                            <ChevronLeft size={16} />
                        </button>
                        <button className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            <BulkUploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onSuccess={() => {
                    fetchAssets();
                }}
            />

            {imageModalOpen && (
                <ImageViewModal
                    asset={selectedAsset}
                    onClose={() => { setImageModalOpen(false); setSelectedAsset(null); }}
                />
            )}

            {historyModalOpen && (
                <AssetHistoryModal
                    asset={selectedAsset}
                    onClose={() => { setHistoryModalOpen(false); setSelectedAsset(null); }}
                />
            )}
        </div>
    );
};

export default AssetList;

