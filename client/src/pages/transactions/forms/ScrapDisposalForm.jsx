import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Save, Trash2 } from 'lucide-react';
import api from '../../../api';

const ScrapDisposalForm = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Master Data
    const [assets, setAssets] = useState([]);

    const [formData, setFormData] = useState({
        disposal_number: '',
        asset_id: '',
        disposal_type: 'Scrap',
        disposal_date: '',
        book_value: '',
        disposal_value: '',
        reason: ''
    });

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        try {
            const response = await api.get('/assets');
            setAssets(response.data);
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/scrap-disposals', {
                ...formData,
                status: 'Pending Approval'
            });
            navigate('/transactions/disposal');
        } catch (error) {
            console.error('Error creating disposal:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/transactions/disposal" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">New Scrap Disposal</h2>
                    <p className="text-slate-500 text-sm mt-1">Initiate asset disposal or write-off</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                        <Trash2 size={20} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Disposal Details</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Disposal Number <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formData.disposal_number}
                                onChange={(e) => setFormData({ ...formData, disposal_number: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="DSP-2025-001"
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
                            <label className="text-sm font-medium text-slate-700">Disposal Type</label>
                            <select
                                value={formData.disposal_type}
                                onChange={(e) => setFormData({ ...formData, disposal_type: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                            >
                                <option value="Scrap">Scrap</option>
                                <option value="Sale">Sale</option>
                                <option value="Donation">Donation</option>
                                <option value="Lost/Stolen">Lost/Stolen</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Disposal Date <span className="text-red-500">*</span></label>
                            <input
                                type="date"
                                value={formData.disposal_date}
                                onChange={(e) => setFormData({ ...formData, disposal_date: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Book Value ($)</label>
                            <input
                                type="number"
                                value={formData.book_value}
                                onChange={(e) => setFormData({ ...formData, book_value: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-slate-700">Disposal Value ($)</label>
                            <input
                                type="number"
                                value={formData.disposal_value}
                                onChange={(e) => setFormData({ ...formData, disposal_value: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="flex flex-col gap-2 md:col-span-2">
                            <label className="text-sm font-medium text-slate-700">Reason / Notes</label>
                            <textarea
                                value={formData.reason}
                                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm resize-none transition-all"
                                rows="4"
                                placeholder="Why is this asset being disposed?"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <Link
                            to="/transactions/disposal"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                        >
                            <Save size={18} /> {loading ? 'Submitting...' : 'Submit Disposal'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScrapDisposalForm;
