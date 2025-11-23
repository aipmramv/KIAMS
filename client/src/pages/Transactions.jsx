import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, TruckIcon, LogIn, ClipboardCheck, Trash2, ChevronRight } from 'lucide-react';

const Transactions = () => {
    const transactionModules = [
        { title: 'Asset Request & Approve', icon: FileText, description: 'Submit and approve asset requests', path: '/transactions/asset-request' },
        { title: 'Transfer (Movement)', icon: TruckIcon, description: 'Track asset transfers and movements', path: '/transactions/transfer' },
        { title: 'Check-in / Check-out', icon: LogIn, description: 'Temporary asset usage tracking', path: '/transactions/check-in-out' },
        { title: 'Quick Verification', icon: ClipboardCheck, description: 'Ad-hoc single asset verification', path: '/transactions/verification' },
        { title: 'Scrap Disposal', icon: Trash2, description: 'Asset disposal and write-off', path: '/transactions/disposal' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Asset Transactions</h2>
                <p className="text-slate-500 text-sm mt-1">Execute and track asset lifecycle events</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {transactionModules.map((module, index) => (
                    <Link
                        to={module.path}
                        key={index}
                        className="flex items-start gap-4 p-6 bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-left group"
                    >
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <module.icon size={24} />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">
                                {module.title}
                            </h3>
                            <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                                {module.description}
                            </p>
                        </div>
                        <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-500 transition-colors self-center" />
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Transactions;
