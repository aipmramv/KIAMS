import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Camera, CheckCircle, ChevronLeft } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../context/ToastContext';

const PlanDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [plan, setPlan] = useState(null);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [verifyData, setVerifyData] = useState({ condition: '', remarks: '', photo: null });

    useEffect(() => {
        fetchPlan();
    }, [id]);

    const fetchPlan = async () => {
        try {
            const response = await api.get(`/verification-plans/${id}`);
            setPlan(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleVerify = (asset) => {
        setSelectedAsset(asset);
        setShowVerifyModal(true);
    };

    const submitVerification = async () => {
        const formData = new FormData();
        formData.append('asset_id', selectedAsset.asset_id._id);
        formData.append('condition', verifyData.condition);
        formData.append('remarks', verifyData.remarks);
        if (verifyData.photo) formData.append('photo', verifyData.photo);

        try {
            await api.post(`/verification-plans/${id}/verify-asset`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            showToast('Asset verified successfully!', 'success');
            setShowVerifyModal(false);
            setVerifyData({ condition: '', remarks: '', photo: null });
            fetchPlan();
        } catch (error) {
            console.error('Error:', error);
            showToast('Failed to verify asset. Please try again.', 'error');
        }
    };

    if (!plan) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/verification')} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft size={20} /></button>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">{plan.plan_name}</h2>
                    <p className="text-slate-500 text-sm">ID: {plan.plan_id}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg border"><p className="text-slate-500 text-sm">Total</p><p className="text-2xl font-bold">{plan.total_assets}</p></div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200"><p className="text-green-700 text-sm">Verified</p><p className="text-2xl font-bold text-green-700">{plan.verified_count}</p></div>
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-200"><p className="text-amber-700 text-sm">Pending</p><p className="text-2xl font-bold text-amber-700">{plan.pending_count}</p></div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200"><p className="text-red-700 text-sm">Not Found</p><p className="text-2xl font-bold text-red-700">{plan.not_found_count}</p></div>
            </div>

            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b"><tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-700">KM Number</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-700">Description</th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-slate-700">Status</th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-slate-700">Action</th>
                    </tr></thead>
                    <tbody className="divide-y">
                        {plan.assets.map(asset => (
                            <tr key={asset._id}>
                                <td className="px-6 py-4 text-sm font-medium">{asset.asset_id?.km_number}</td>
                                <td className="px-6 py-4 text-sm">{asset.asset_id?.description}</td>
                                <td className="px-6 py-4 text-center"><span className={`px-2 py-1 text-xs rounded ${asset.verification_status === 'Verified' ? 'bg-green-100 text-green-700' : asset.verification_status === 'Not Found' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>{asset.verification_status}</span></td>
                                <td className="px-6 py-4 text-center">
                                    {asset.verification_status === 'Pending' && (
                                        <button onClick={() => handleVerify(asset)} className="text-blue-600 hover:text-blue-700 font-medium text-sm">Verify</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showVerifyModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
                        <h3 className="text-lg font-bold">Verify Asset</h3>
                        <p className="text-sm text-slate-600">{selectedAsset.asset_id?.km_number} - {selectedAsset.asset_id?.description}</p>

                        <div>
                            <label className="text-sm font-medium text-slate-700">Condition *</label>
                            <select value={verifyData.condition} onChange={(e) => setVerifyData({ ...verifyData, condition: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border" required>
                                <option value="">Select</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                                <option value="Not Found">Not Found</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-slate-700">Photo *</label>
                            <input type="file" accept="image/*" capture="environment" onChange={(e) => setVerifyData({ ...verifyData, photo: e.target.files[0] })} className="mt-1 w-full px-4 py-2.5 rounded-lg border" required />
                        </div>

                        <div>
                            <label className="text-sm font-medium text-slate-700">Remarks</label>
                            <textarea value={verifyData.remarks} onChange={(e) => setVerifyData({ ...verifyData, remarks: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border resize-none" rows="3"></textarea>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowVerifyModal(false)} className="px-4 py-2 border rounded-lg hover:bg-slate-50">Cancel</button>
                            <button onClick={submitVerification} disabled={!verifyData.condition || !verifyData.photo} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                                <CheckCircle size={18} /> Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlanDetails;
