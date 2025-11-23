import React, { useState, useEffect } from 'react';
import { X, Clock, User, Package, ArrowRightLeft, CheckCircle, XCircle, FileText, Loader } from 'lucide-react';
import api from '../api';

const AssetHistoryModal = ({ asset, onClose }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (asset) {
            fetchHistory();
        }
    }, [asset]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/asset-history/${asset._id}`);
            setHistory(response.data);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getActionIcon = (actionType) => {
        switch (actionType) {
            case 'created':
                return <Package className="text-green-600" size={20} />;
            case 'updated':
                return <FileText className="text-blue-600" size={20} />;
            case 'transferred':
                return <ArrowRightLeft className="text-purple-600" size={20} />;
            case 'checked_out':
                return <CheckCircle className="text-amber-600" size={20} />;
            case 'checked_in':
                return <CheckCircle className="text-green-600" size={20} />;
            case 'disposed':
                return <XCircle className="text-red-600" size={20} />;
            case 'verified':
                return <CheckCircle className="text-blue-600" size={20} />;
            default:
                return <Clock className="text-slate-600" size={20} />;
        }
    };

    const getActionColor = (actionType) => {
        switch (actionType) {
            case 'created':
                return 'bg-green-50 border-green-200 text-green-700';
            case 'updated':
                return 'bg-blue-50 border-blue-200 text-blue-700';
            case 'transferred':
                return 'bg-purple-50 border-purple-200 text-purple-700';
            case 'checked_out':
                return 'bg-amber-50 border-amber-200 text-amber-700';
            case 'checked_in':
                return 'bg-green-50 border-green-200 text-green-700';
            case 'disposed':
                return 'bg-red-50 border-red-200 text-red-700';
            case 'verified':
                return 'bg-blue-50 border-blue-200 text-blue-700';
            default:
                return 'bg-slate-50 border-slate-200 text-slate-700';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return 'Today at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Yesterday at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        }
    };

    if (!asset) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <div>
                        <h3 className="font-semibold text-slate-800 text-lg">Asset History</h3>
                        <p className="text-sm text-slate-500 mt-0.5">{asset.km_number} - {asset.description}</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md hover:bg-slate-200">
                        <X size={24} />
                    </button>
                </div>

                {/* Timeline Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] bg-slate-50">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader className="animate-spin text-blue-600 mb-4" size={40} />
                            <p className="text-slate-600">Loading history...</p>
                        </div>
                    ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                                <Clock className="text-slate-400" size={40} />
                            </div>
                            <p className="text-slate-600 font-medium text-lg">No History Available</p>
                            <p className="text-slate-500 text-sm mt-2">This asset doesn't have any recorded history yet.</p>
                        </div>
                    ) : (
                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200"></div>

                            <div className="space-y-6">
                                {history.map((entry, index) => (
                                    <div key={entry._id} className="relative pl-16">
                                        {/* Timeline dot */}
                                        <div className="absolute left-0 top-1 w-12 h-12 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm">
                                            {getActionIcon(entry.action_type)}
                                        </div>

                                        {/* Content card */}
                                        <div className={`rounded-lg border p-4 ${getActionColor(entry.action_type)} shadow-sm`}>
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-sm capitalize mb-1">
                                                        {entry.action_type.replace(/_/g, ' ')}
                                                    </h4>
                                                    <p className="text-sm mb-2">{entry.description}</p>
                                                    <div className="flex items-center gap-4 text-xs opacity-75">
                                                        <div className="flex items-center gap-1">
                                                            <User size={12} />
                                                            <span>{entry.performed_by?.name || 'System'}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Clock size={12} />
                                                            <span>{formatDate(entry.action_date)}</span>
                                                        </div>
                                                    </div>

                                                    {/* Show metadata if available */}
                                                    {entry.metadata && entry.metadata.transaction_id && (
                                                        <div className="mt-2 pt-2 border-t border-current opacity-50">
                                                            <p className="text-xs">Transaction ID: {entry.metadata.transaction_id}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
                    <p className="text-sm text-slate-500">
                        {history.length} {history.length === 1 ? 'entry' : 'entries'} found
                    </p>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 font-medium text-sm transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssetHistoryModal;
