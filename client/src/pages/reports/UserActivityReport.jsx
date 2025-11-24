// src/pages/reports/UserActivityReport.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';
import AdvancedReportGrid from '../../components/AdvancedReportGrid';
import { useToast } from '../../context/ToastContext';

const UserActivityReport = () => {
    const { showToast } = useToast();
    const [rowData, setRowData] = useState([]);

    const columnDefs = [
        { headerName: 'User', field: 'user.name', sortable: true, filter: true },
        { headerName: 'Email', field: 'user.email', sortable: true, filter: true },
        { headerName: 'Login Time', field: 'loginTime', sortable: true, filter: true },
        { headerName: 'Page Accessed', field: 'page', sortable: true, filter: true },
        { headerName: 'Action', field: 'action', sortable: true, filter: true },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Assuming an endpoint that returns user activity logs
                const response = await api.get('/reports/user-activity');
                setRowData(response.data);
            } catch (error) {
                console.error('Error loading user activity report:', error);
                showToast('Failed to load User Activity Report', 'error');
            }
        };
        fetchData();
    }, []);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">User Activity & Access Log Report</h2>
            <div className="h-[600px] bg-white rounded-lg shadow-sm">
                <AdvancedReportGrid columnDefs={columnDefs} rowData={rowData} />
            </div>
        </div>
    );
};

export default UserActivityReport;
