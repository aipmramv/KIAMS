// src/pages/reports/AssetInventoryReport.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';
import AdvancedReportGrid from '../../components/AdvancedReportGrid';
import { useToast } from '../../context/ToastContext';

const AssetInventoryReport = () => {
    const { showToast } = useToast();
    const [rowData, setRowData] = useState([]);

    const columnDefs = [
        { headerName: 'Asset #', field: 'asset_number', sortable: true, filter: true },
        { headerName: 'Description', field: 'description', sortable: true, filter: true },
        { headerName: 'Department', field: 'department.name', sortable: true, filter: true },
        { headerName: 'Status', field: 'current_status.name', sortable: true, filter: true },
        { headerName: 'Location', field: 'location.name', sortable: true, filter: true },
        { headerName: 'Custodian', field: 'custodian', sortable: true, filter: true },
        // Hidden columns available in menu
        { headerName: 'KM Number', field: 'km_number', sortable: true, filter: true, hide: true },
        { headerName: 'Classification', field: 'classification.name', sortable: true, filter: true, hide: true },
        { headerName: 'Asset Group', field: 'grouping.name', sortable: true, filter: true, hide: true },
        { headerName: 'Capitalization Date', field: 'capitalization_date', sortable: true, filter: true, hide: true },
        { headerName: 'Asset Life (Years)', field: 'asset_life', sortable: true, filter: true, hide: true },
        { headerName: 'Purchase Value', field: 'purchase_value', sortable: true, filter: true, hide: true },
        { headerName: 'Brand', field: 'brand', sortable: true, filter: true, hide: true },
        { headerName: 'Model', field: 'model_number', sortable: true, filter: true, hide: true },
        { headerName: 'Serial #', field: 'serial_number', sortable: true, filter: true, hide: true },
        { headerName: 'Quantity', field: 'ledger_quantity', sortable: true, filter: true, hide: true },
        { headerName: 'Current User', field: 'current_user', sortable: true, filter: true, hide: true },
        { headerName: 'Coordinator', field: 'asset_coordinator.name', sortable: true, filter: true, hide: true },
        { headerName: 'Team/Tribe', field: 'team_tribe', sortable: true, filter: true, hide: true },
        { headerName: 'Project', field: 'ongoing_project', sortable: true, filter: true, hide: true },
        { headerName: 'Weekly Usage', field: 'weekly_usage', sortable: true, filter: true, hide: true },
        { headerName: 'Floor', field: 'floor', sortable: true, filter: true, hide: true },
        { headerName: 'Lab', field: 'laboratory', sortable: true, filter: true, hide: true },
        { headerName: 'Verification Status', field: 'verification_status', sortable: true, filter: true, hide: true },
        { headerName: 'Verified On', field: 'verified_on', sortable: true, filter: true, hide: true },
        { headerName: 'Condition', field: 'usable_condition.name', sortable: true, filter: true, hide: true },
        { headerName: 'Working Condition', field: 'working_condition', sortable: true, filter: true, hide: true },
        { headerName: 'Condition Comments', field: 'condition_comments', sortable: true, filter: true, hide: true },
        { headerName: 'Invoice', field: 'invoice_url', sortable: true, filter: true, hide: true },
        { headerName: 'Warranty', field: 'warranty_certificate_url', sortable: true, filter: true, hide: true },
        { headerName: 'Calibration', field: 'calibration_certificate_url', sortable: true, filter: true, hide: true },
        { headerName: 'Photo', field: 'asset_photo_url', sortable: true, filter: true, hide: true },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.post('/reports/generate'); // no filters returns all
                setRowData(response.data);
            } catch (error) {
                console.error('Error loading asset inventory report:', error);
                showToast('Failed to load Asset Inventory Report', 'error');
            }
        };
        fetchData();
    }, []);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Asset Inventory Report</h2>
            <div className="h-[600px] bg-white rounded-lg shadow-sm">
                <AdvancedReportGrid columnDefs={columnDefs} rowData={rowData} />
            </div>
        </div>
    );
};

export default AssetInventoryReport;
