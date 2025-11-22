import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Save, ClipboardCheck } from 'lucide-react';
import api from '../../../api';

const VerificationForm = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Master Data
    const [assets, setAssets] = useState([]);
    const [users, setUsers] = useState([]);
    const [conditions, setConditions] = useState([]);

    const [formData, setFormData] = useState({
        verification_number: '',
        asset_id: '',
        verified_by: '',
        verification_date: '',
        physical_status: 'Found',
        condition_verified: '',
        remarks: ''
    });

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        try {
            const [assetsRes, usersRes, conditionsRes] = await Promise.all([
                api.get('/assets'),
                api.get('/users'),
                api.get('/conditions')
            ]);
            setAssets(assetsRes.data);
            setUsers(usersRes.data);
            setConditions(conditionsRes.data);
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/verifications', formData);
            navigate('/transactions/verification');
        } catch (error) {
            console.error('Error creating verification:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/transactions/verification" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">New Verification</h2>
                    <p className="text-slate-500 text-sm mt-1">Record physical asset audit results</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <ClipboardCheck size={20} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Verification Details</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Verification Number <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.verification_number}
                                onChange={(e) => setFormData({ ...formData, verification_number: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="VER-2025-001"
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
                            <label className="text-sm font-medium text-slate-700">Verified By <span className="text-red-500">*</span></label>
                            <select
                                value={formData.verified_by}
                                onChange={(e) => setFormData({ ...formData, verified_by: e.target.value })}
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
                            <label className="text-sm font-medium text-slate-700">Verification Date <span className="text-red-500">*</span></label>
                            <input
                                type="date"
                                value={formData.verification_date}
                                onChange={(e) => setFormData({ ...formData, verification_date: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Physical Status</label>
                            <select
                                value={formData.physical_status}
                                onChange={(e) => setFormData({ ...formData, physical_status: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="Found">Found</option>
                                <option value="Not Found">Not Found</option>
                                <option value="Damaged">Damaged</option>
                                <option value="Missing">Missing</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Condition</label>
                            <select
                                value={formData.condition_verified}
                                onChange={(e) => setFormData({ ...formData, condition_verified: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="">Select Condition</option>
                                {conditions.map(cond => (
                                    <option key={cond._id} value={cond._id}>{cond.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-700">Remarks</label>
                            <textarea
                                value={formData.remarks}
                                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm resize-none transition-all"
                                rows="3"
                                placeholder="Verification notes..."
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <Link
                            to="/transactions/verification"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                        >
                            <Save size={18} /> {loading ? 'Saving...' : 'Save Verification'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VerificationForm;
