import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, CheckCircle, Clock, XCircle } from 'lucide-react';
import api from '../../../api';

const VerificationPlans = () => {
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const response = await api.get('/verification-plans');
            setPlans(response.data);
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            Draft: 'bg-slate-100 text-slate-700',
            Active: 'bg-blue-100 text-blue-700',
            Completed: 'bg-green-100 text-green-700',
            Cancelled: 'bg-red-100 text-red-700'
        };
        return colors[status] || 'bg-slate-100 text-slate-700';
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Verification Plans</h2>
                    <p className="text-slate-500 text-sm mt-1">Manage asset verification plans</p>
                </div>
                <button onClick={() => navigate('/verification/create')} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium shadow-sm">
                    <Plus size={18} /> New Plan
                </button>
            </div>

            {loading ? (
                <div className="text-center py-12"><p className="text-slate-500">Loading plans...</p></div>
            ) : plans.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border">
                    <p className="text-slate-500">No verification plans yet. Create your first plan!</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Plan ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase">Plan Name</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Total</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Verified</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Pending</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Not Found</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Progress</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-slate-700 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {plans.map(plan => {
                                const progress = plan.total_assets > 0 ? ((plan.verified_count + plan.not_found_count) / plan.total_assets * 100).toFixed(0) : 0;
                                return (
                                    <tr key={plan._id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-900 font-medium">{plan.plan_id}</td>
                                        <td className="px-6 py-4 text-sm text-slate-700">{plan.plan_name}</td>
                                        <td className="px-6 py-4 text-sm text-center text-slate-700">{plan.total_assets}</td>
                                        <td className="px-6 py-4 text-sm text-center"><span className="inline-flex items-center gap-1 text-green-700"><CheckCircle size={14} />{plan.verified_count}</span></td>
                                        <td className="px-6 py-4 text-sm text-center"><span className="inline-flex items-center gap-1 text-amber-700"><Clock size={14} />{plan.pending_count}</span></td>
                                        <td className="px-6 py-4 text-sm text-center"><span className="inline-flex items-center gap-1 text-red-700"><XCircle size={14} />{plan.not_found_count}</span></td>
                                        <td className="px-6 py-4 text-center"><span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(plan.status)}`}>{plan.status}</span></td>
                                        <td className="px-6 py-4">
                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
                                            </div>
                                            <p className="text-xs text-slate-500 text-center mt-1">{progress}%</p>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => navigate(`/verification/${plan._id}`)} className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default VerificationPlans;
