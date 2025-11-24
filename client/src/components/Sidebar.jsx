import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Box, FileText, BarChart3, Settings, LogOut, ChevronDown, ChevronRight, Menu } from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Admin';
    const navigate = useNavigate();

    const [expanded, setExpanded] = useState({
        transactions: false,
        reports: false,
        admin: false
    });

    const toggle = (key) => {
        setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const MenuItem = ({ icon: Icon, label, path, hasSubmenu, expandedKey, isActive }) => {
        if (hasSubmenu) {
            return (
                <button
                    onClick={() => toggle(expandedKey)}
                    className={`w-full flex items-center justify-between px-4 py-3 transition-colors ${isActive ? 'bg-yellow-300 text-black' : 'text-white hover:bg-blue-800'}`}
                >
                    <div className="flex items-center gap-3">
                        {Icon && <Icon size={20} />}
                        <span className="font-medium">{label}</span>
                    </div>
                    {expanded[expandedKey] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
            );
        }

        return (
            <Link
                to={path}
                className={`flex items-center gap-3 px-4 py-3 transition-colors ${isActive ? 'bg-yellow-300 text-black font-semibold' : 'text-white hover:bg-blue-800'}`}
            >
                {Icon && <Icon size={20} />}
                <span className="font-medium">{label}</span>
            </Link>
        );
    };

    const SubMenuItem = ({ label, path }) => {
        const isActive = location.pathname === path;
        return (
            <Link
                to={path}
                className={`block pl-12 pr-4 py-2 text-sm transition-colors ${isActive ? 'text-yellow-300 font-medium' : 'text-blue-100 hover:text-white'}`}
            >
                {label}
            </Link>
        );
    };

    return (
        <div className="h-screen w-64 bg-blue-700 flex flex-col fixed left-0 top-0 z-20 shadow-xl">
            {/* Logo Area */}
            <div className="h-16 flex items-center px-6 border-b border-blue-600">
                <div className="flex items-center gap-2 text-white">
                    <Menu size={24} />
                    <span className="font-bold text-xl tracking-wide">K-IAMS</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 overflow-y-auto">
                <MenuItem
                    label="Dashboard"
                    path="/"
                    isActive={location.pathname === '/'}
                />

                <MenuItem
                    label="Asset Management"
                    path="/assets"
                    isActive={location.pathname.startsWith('/assets')}
                />

                <div>
                    <MenuItem
                        label="Asset Transactions"
                        hasSubmenu
                        expandedKey="transactions"
                        isActive={location.pathname.startsWith('/transactions')}
                    />
                    {expanded.transactions && (
                        <div className="bg-blue-800 py-2">
                            <SubMenuItem label="Asset Request" path="/transactions/asset-request" />
                            <SubMenuItem label="Asset Transfer" path="/transactions/transfer" />
                            <SubMenuItem label="Check-in / Check-out" path="/transactions/check-in-out" />
                            <SubMenuItem label="Quick Verification" path="/transactions/verification" />
                            <SubMenuItem label="Scrap Disposal" path="/transactions/disposal" />
                        </div>
                    )}
                </div>

                <MenuItem
                    label="Verification Plans"
                    path="/verification"
                    isActive={location.pathname.startsWith('/verification')}
                />

                <div>
                    <MenuItem
                        label="Reports"
                        hasSubmenu
                        expandedKey="reports"
                        isActive={location.pathname.startsWith('/reports')}
                    />
                    {expanded.reports && (
                        <div className="bg-blue-800 py-2">
                            <SubMenuItem label="Asset Inventory" path="/reports/assets" />
                            <SubMenuItem label="Asset Lifecycle" path="/reports/lifecycle" />
                            <SubMenuItem label="Transaction History" path="/reports/transactions" />
                            <SubMenuItem label="Location Utilization" path="/reports/locations" />
                            <SubMenuItem label="User Activity" path="/reports/user-activity" />
                        </div>
                    )}
                </div>

                {isAdmin && (
                    <div>
                        <MenuItem
                            label="Administration"
                            hasSubmenu
                            expandedKey="admin"
                            isActive={location.pathname.startsWith('/admin')}
                        />
                        {expanded.admin && (
                            <div className="bg-blue-800 py-2">
                                <SubMenuItem label="User Management" path="/admin/users" />
                                <SubMenuItem label="Masters" path="/admin/masters" />
                            </div>
                        )}
                    </div>
                )}
            </nav>

            {/* Footer / Logout */}
            <div className="p-4 border-t border-blue-600">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2 w-full text-white hover:bg-blue-800 rounded-md transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
