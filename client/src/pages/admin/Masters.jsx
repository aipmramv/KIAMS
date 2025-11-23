import React from 'react';
import { Link } from 'react-router-dom';
import {
    Tags, MapPin, Building2, Users, ArrowRightLeft,
    HelpCircle, Activity, AlertCircle, Calendar, Bell
} from 'lucide-react';

const Masters = () => {
    const { showToast } = useToast();
    const masterModules = [
        { title: 'Classifications', path: '/admin/classification', icon: Tags, description: 'Manage asset categories and types' },
        { title: 'Locations', path: '/admin/location', icon: MapPin, description: 'Manage physical locations and sites' },
        { title: 'Departments', path: '/admin/department', icon: Building2, description: 'Manage organization departments' },
        { title: 'Coordinators', path: '/admin/coordinator', icon: Users, description: 'Manage asset coordinators' },
        { title: 'Movement Types', path: '/admin/movement-type', icon: ArrowRightLeft, description: 'Define types of asset movements' },
        { title: 'Reason Codes', path: '/admin/reason-code', icon: HelpCircle, description: 'Standardize reasons for actions' },
        { title: 'Statuses', path: '/admin/status', icon: Activity, description: 'Define asset lifecycle statuses' },
        { title: 'Conditions', path: '/admin/condition', icon: AlertCircle, description: 'Define physical condition grades' },
        { title: 'Audit Plans', path: '/admin/audit-plan', icon: Calendar, description: 'Schedule and manage audits' },
        { title: 'Notification Rules', path: '/admin/notification-rule', icon: Bell, description: 'Configure system alerts' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Master Data Management</h2>
                <p className="text-slate-500 text-sm mt-1">Configure and manage system-wide master data</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {masterModules.map((module, index) => {
                    const Icon = module.icon;
                    return (
                        <Link
                            key={index}
                            to={module.path}
                            className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <Icon className="text-blue-600" size={24} />
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{module.title}</h3>
                            <p className="text-slate-500 text-sm">{module.description}</p>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default Masters;
