import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
    const location = useLocation();

    // Determine title based on path
    const getTitle = () => {
        switch (location.pathname) {
            case '/': return 'Dashboard';
            case '/assets': return 'Asset Management';
            case '/transactions': return 'Asset Transactions';
            case '/reports': return 'Reports';
            case '/admin': return 'Administration';
            default: return 'Dashboard';
        }
    };

    return (
        <div className="flex min-h-screen bg-background font-sans">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col">
                <Header title={getTitle()} />
                <main className="flex-1 p-8 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
