import React from 'react';
import { Link } from 'react-router-dom';
import {
    Users,
    Tags,
    Layers,
    MapPin,
    Briefcase,
    UserCheck,
    ArrowLeftRight,
    HelpCircle,
    Activity,
    HeartPulse,
    ClipboardCheck,
    Bell,
    ChevronRight
} from 'lucide-react';

const Admin = () => {
    const adminModules = [
        { title: 'User Management', icon: Users, description: 'Manage users, roles, and permissions', path: '/admin/users' },
        { title: 'Classification', icon: Tags, description: 'Configure asset classifications and categories', path: '/admin/classification' },
        { title: 'Asset Grouping', icon: Layers, description: 'Define logical groupings for assets', path: '/admin/classification' },
        { title: 'Location', icon: MapPin, description: 'Manage physical locations, floors, and rooms', path: '/admin/location' },
        { title: 'Department / Team', icon: Briefcase, description: 'Setup organizational structure', path: '/admin/department' },
        { title: 'Coordinator (SPOC)', icon: UserCheck, description: 'Assign single points of contact', path: '/admin/coordinator' },
        { title: 'Movement Type', icon: ArrowLeftRight, description: 'Define asset movement categories', path: '/admin/movement-type' },
        { title: 'Reason Code', icon: HelpCircle, description: 'Standardize reasons for actions', path: '/admin/reason-code' },
        { title: 'Status', icon: Activity, description: 'Configure asset lifecycle statuses', path: '/admin/status' },
        { title: 'Condition', icon: HeartPulse, description: 'Define asset condition grading', path: '/admin/condition' },
        { title: 'Verification/Audit Plan', icon: ClipboardCheck, description: 'Schedule and manage audits', path: '/admin/audit-plan' },
        { title: 'Alert/Notification Rule', icon: Bell, description: 'Setup automated alerts and rules', path: '/admin/notification-rule' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Administration</h2>
                <p className="text-slate-500 text-sm mt-1">Configure system settings and master data</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {adminModules.map((module, index) => (
                    <Link
                        to={module.path || '#'}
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

export default Admin;
