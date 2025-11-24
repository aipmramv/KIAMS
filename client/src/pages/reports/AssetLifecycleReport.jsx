// src/pages/reports/AssetLifecycleReport.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';
import AdvancedReportGrid from '../../components/AdvancedReportGrid';
import { useToast } from '../../context/ToastContext';

const AssetLifecycleReport = () => {
    const { showToast } = useToast();
    const [rowData, setRowData] = useState([]);

    const columnDefs = [
        { headerName: 'Asset #', field: 'asset_number', sortable: true, filter: true },
        { headerName: 'Description', field: 'description', sortable: true, filter: true },
        { headerName: 'Purchase Date', field: 'purchase_date', sortable: true, filter: true },
        { headerName: 'Depreciation Years', field: 'depreciation_years', sortable: true, filter: true },
        { headerName: 'Current Status', field: 'current_status.name', sortable: true, filter: true },
        { headerName: 'Location', field: 'location.name', sortable: true, filter: true },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.post('/reports/generate'); // no filters returns all
                setRowData(response.data);
            } catch (error) {
                console.error('Error loading asset lifecycle report:', error);
                showToast('Failed to load Asset Lifecycle Report', 'error');
            }
        };
        fetchData();
    }, []);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Asset Lifecycle / Depreciation Report</h2>
            <div className="h-[600px] bg-white rounded-lg shadow-sm">
                <AdvancedReportGrid columnDefs={columnDefs} rowData={rowData} />
            </div>
        </div>
    );
};

export default AssetLifecycleReport;
