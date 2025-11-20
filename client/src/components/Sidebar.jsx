import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Box, FileText, BarChart3, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Box, label: 'Asset Management', path: '/assets' },
        { icon: FileText, label: 'Asset Transactions', path: '/transactions' },
        { icon: BarChart3, label: 'Reports', path: '/reports' },
        { icon: Settings, label: 'Administration', path: '/admin' },
    ];

    return (
        <div className="h-screen w-64 bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-20">
            <div className="h-16 flex items-center px-6 border-b border-slate-200">
                <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold text-lg mr-3">
                    A
                </div>
                <span className="font-bold text-xl text-slate-800 tracking-tight">K-IAMS</span>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 group ${isActive
                                ? 'bg-blue-50 text-blue-700 font-medium'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <Icon
                                size={20}
                                className={isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}
                            />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-200">
                <button className="flex items-center gap-3 px-3 py-2.5 w-full text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-md transition-colors">
                    <LogOut size={20} className="text-slate-400" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
