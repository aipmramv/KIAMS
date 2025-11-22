import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Save, TruckIcon } from 'lucide-react';
import api from '../../../api';

const AssetTransferForm = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Master Data
    const [assets, setAssets] = useState([]);
    const [locations, setLocations] = useState([]);
    const [users, setUsers] = useState([]);
    const [movementTypes, setMovementTypes] = useState([]);

    const [formData, setFormData] = useState({
        transfer_number: '',
        asset_id: '',
        from_location: '',
        to_location: '',
        from_user: '',
        to_user: '',
        movement_type: '',
        transfer_date: '',
        reason_code: ''
    });

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        try {
            const [assetsRes, locationsRes, usersRes, movementTypesRes] = await Promise.all([
                api.get('/assets'),
                api.get('/locations'),
                api.get('/users'),
                api.get('/movement-types')
            ]);
            setAssets(assetsRes.data);
            setLocations(locationsRes.data);
            setUsers(usersRes.data);
            setMovementTypes(movementTypesRes.data);
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/asset-transfers', {
                ...formData,
                status: 'Pending'
            });
            navigate('/transactions/transfer');
        } catch (error) {
            console.error('Error creating transfer:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/transactions/transfer" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">New Asset Transfer</h2>
                    <p className="text-slate-500 text-sm mt-1">Record a new asset movement</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <TruckIcon size={20} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Transfer Details</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Transfer Number <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.transfer_number}
                                onChange={(e) => setFormData({ ...formData, transfer_number: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="TRF-2025-001"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Asset <span className="text-red-500">*</span></label>
                            <select
                                value={formData.asset_id}
                                onChange={(e) => setFormData({ ...formData, asset_id: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                required
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset._id} value={asset._id}>{asset.description} ({asset.asset_number})</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Movement Type</label>
                            <select
                                value={formData.movement_type}
                                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="">Select Type</option>
                                {movementTypes.map(type => (
                                    <option key={type._id} value={type.name}>{type.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Transfer Date <span className="text-red-500">*</span></label>
                            <input
                                type="date"
                                value={formData.transfer_date}
                                onChange={(e) => setFormData({ ...formData, transfer_date: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                required
                            />
                        </div>

                        {/* From Section */}
                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-slate-700">From Location</label>
                                <select
                                    value={formData.from_location}
                                    onChange={(e) => setFormData({ ...formData, from_location: e.target.value })}
                                    className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                >
                                    <option value="">Select Location</option>
                                    {locations.map(loc => (
                                        <option key={loc._id} value={loc._id}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-slate-700">From User (Optional)</label>
                                <select
                                    value={formData.from_user}
                                    onChange={(e) => setFormData({ ...formData, from_user: e.target.value })}
                                    className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                >
                                    <option value="">Select User</option>
                                    {users.map(user => (
                                        <option key={user._id} value={user._id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* To Section */}
                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-slate-700">To Location</label>
                                <select
                                    value={formData.to_location}
                                    onChange={(e) => setFormData({ ...formData, to_location: e.target.value })}
                                    className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                >
                                    <option value="">Select Location</option>
                                    {locations.map(loc => (
                                        <option key={loc._id} value={loc._id}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-slate-700">To User (Optional)</label>
                                <select
                                    value={formData.to_user}
                                    onChange={(e) => setFormData({ ...formData, to_user: e.target.value })}
                                    className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                >
                                    <option value="">Select User</option>
                                    {users.map(user => (
                                        <option key={user._id} value={user._id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <Link
                            to="/transactions/transfer"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                        >
                            <Save size={18} /> {loading ? 'Creating Transfer...' : 'Create Transfer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssetTransferForm;
