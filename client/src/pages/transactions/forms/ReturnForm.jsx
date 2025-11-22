import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ChevronLeft, RotateCcw, AlertCircle } from 'lucide-react';
import api from '../../../api';

const ReturnForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [transaction, setTransaction] = useState(null);

    const [formData, setFormData] = useState({
        return_date: new Date().toISOString().split('T')[0],
        condition: 'Good',
        notes: ''
    });

    useEffect(() => {
        fetchTransaction();
    }, [id]);

    const fetchTransaction = async () => {
        try {
            // In a real app, we might have a specific endpoint for getting one transaction
            // For now, we'll fetch all and find (or assume the list endpoint supports ID filtering if implemented)
            // Since we don't have a specific GET /:id implemented in the backend list loop, 
            // I'll just fetch all and find it. Ideally backend should support GET /:id.
            // Let's assume the user clicks from the list where we have the data, 
            // but for a direct link we need to fetch.
            // I'll implement a simple find from the list for now as a fallback.
            const response = await api.get('/check-in-outs');
            const found = response.data.find(t => t._id === id);
            if (found) {
                setTransaction(found);
            } else {
                // Handle not found
                console.error('Transaction not found');
            }
        } catch (error) {
            console.error('Error fetching transaction:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put(`/check-in-outs/${id}`, {
                ...formData,
                status: 'Returned'
            });
            navigate('/transactions/check-in-out');
        } catch (error) {
            console.error('Error processing return:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!transaction) {
        return <div className="p-8 text-center text-slate-500">Loading transaction details...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/transactions/check-in-out" className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <ChevronLeft size={20} />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Return Asset</h2>
                    <p className="text-slate-500 text-sm mt-1">Process asset return</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <RotateCcw size={20} />
                    </div>
                    <h3 className="font-semibold text-slate-800">Return Details</h3>
                </div>

                <div className="p-6 bg-blue-50 border-b border-blue-100 flex gap-4 items-start">
                    <AlertCircle className="text-blue-600 shrink-0 mt-0.5" size={20} />
                    <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">Transaction: {transaction.transaction_number}</p>
                        <p>Asset: {transaction.asset_id?.description} ({transaction.asset_id?.km_number})</p>
                        <p>Checked Out By: {transaction.user_id?.name}</p>
                        <p>Date: {new Date(transaction.checkout_date).toLocaleDateString()}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700">Return Date <span className="text-red-500">*</span></label>
                        <input
                            type="date"
                            value={formData.return_date}
                            onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                            className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all"
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700">Condition <span className="text-red-500">*</span></label>
                        <select
                            value={formData.condition}
                            onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                            className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm bg-white transition-all"
                        >
                            <option value="Good">Good</option>
                            <option value="Fair">Fair</option>
                            <option value="Damaged">Damaged</option>
                            <option value="Scrap">Scrap</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700">Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm resize-none transition-all"
                            rows="4"
                            placeholder="Return comments..."
                        />
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                        <Link
                            to="/transactions/check-in-out"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                        >
                            <RotateCcw size={18} /> {loading ? 'Processing...' : 'Confirm Return'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReturnForm;
