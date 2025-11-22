import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Save, FileText } from 'lucide-react';
import api from '../../../api';

const AssetRequestForm = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        request_number: '',
        asset_id: '',
        requested_by: '',
        request_type: 'New Allocation',
        justification: '',
        priority: 'Medium',
        required_date: ''
    });

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        try {
            const [usersRes, assetsRes] = await Promise.all([
                api.get('/users'),
                api.get('/assets')
            ]);
            setUsers(usersRes.data);
            setAssets(assetsRes.data);
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/asset-requests', {
                ...formData,
                status: 'Pending',
                requested_date: new Date()
            });
            navigate('/transactions/asset-request');
        } catch (error) {
            console.error('Error creating request:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/transactions/asset-request" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">New Asset Request</h2>
                    <p className="text-slate-500 text-sm mt-1">Submit a new request for asset allocation or service</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <FileText size={20} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Request Details</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Request Number <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.request_number}
                                onChange={(e) => setFormData({ ...formData, request_number: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="REQ-2025-001"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Requested By <span className="text-red-500">*</span></label>
                            <select
                                value={formData.requested_by}
                                onChange={(e) => setFormData({ ...formData, requested_by: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                                required
                            >
                                <option value="">Select User</option>
                                {users.map(user => (
                                    <option key={user._id} value={user._id}>{user.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Asset (Optional)</label>
                            <select
                                value={formData.asset_id}
                                onChange={(e) => setFormData({ ...formData, asset_id: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="">Select Asset</option>
                                {assets.map(asset => (
                                    <option key={asset._id} value={asset._id}>{asset.description} ({asset.asset_number})</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Request Type</label>
                            <select
                                value={formData.request_type}
                                onChange={(e) => setFormData({ ...formData, request_type: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="New Allocation">New Allocation</option>
                                <option value="Replacement">Replacement</option>
                                <option value="Repair">Repair</option>
                                <option value="Return">Return</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Priority</label>
                            <select
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Required Date <span className="text-red-500">*</span></label>
                            <input
                                type="date"
                                value={formData.required_date}
                                onChange={(e) => setFormData({ ...formData, required_date: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-700">Justification <span className="text-red-500">*</span></label>
                            <textarea
                                value={formData.justification}
                                onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm resize-none transition-all"
                                rows="4"
                                placeholder="Please explain why this asset is needed..."
                                required
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <Link
                            to="/transactions/asset-request"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                        >
                            <Save size={18} /> {loading ? 'Submitting...' : 'Submit Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssetRequestForm;
