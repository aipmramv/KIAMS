// src/pages/reports/TransactionHistoryReport.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';
import AdvancedReportGrid from '../../components/AdvancedReportGrid';
import { useToast } from '../../context/ToastContext';

const TransactionHistoryReport = () => {
    const { showToast } = useToast();
    const [rowData, setRowData] = useState([]);

    const columnDefs = [
        { headerName: 'Transaction #', field: 'transaction_number', sortable: true, filter: true },
        { headerName: 'Asset #', field: 'asset_number', sortable: true, filter: true },
        { headerName: 'Type', field: 'transaction_type', sortable: true, filter: true },
        { headerName: 'Date', field: 'createdAt', sortable: true, filter: true },
        { headerName: 'User', field: 'user.name', sortable: true, filter: true },
        { headerName: 'Status', field: 'status', sortable: true, filter: true },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Assuming a dedicated endpoint for transaction history exists
                const response = await api.get('/reports/transactions');
                setRowData(response.data);
            } catch (error) {
                console.error('Error loading transaction history report:', error);
                showToast('Failed to load Transaction History Report', 'error');
            }
        };
        fetchData();
    }, []);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Transaction History Report</h2>
            <div className="h-[600px] bg-white rounded-lg shadow-sm">
                <AdvancedReportGrid columnDefs={columnDefs} rowData={rowData} />
            </div>
        </div>
    );
};

export default TransactionHistoryReport;
