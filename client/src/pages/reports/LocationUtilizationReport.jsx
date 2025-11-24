// src/pages/reports/LocationUtilizationReport.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';
import AdvancedReportGrid from '../../components/AdvancedReportGrid';
import { useToast } from '../../context/ToastContext';

const LocationUtilizationReport = () => {
    const { showToast } = useToast();
    const [rowData, setRowData] = useState([]);

    const columnDefs = [
        { headerName: 'Location', field: 'location.name', sortable: true, filter: true },
        { headerName: 'Total Assets', field: 'totalAssets', sortable: true, filter: true },
        { headerName: 'Occupied %', field: 'occupiedPercent', sortable: true, filter: true },
        { headerName: 'Available %', field: 'availablePercent', sortable: true, filter: true },
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Assuming an endpoint that returns location utilization stats
                const response = await api.get('/reports/location-utilization');
                setRowData(response.data);
            } catch (error) {
                console.error('Error loading location utilization report:', error);
                showToast('Failed to load Location Utilization Report', 'error');
            }
        };
        fetchData();
    }, []);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">Location / Facility Utilization Report</h2>
            <div className="h-[600px] bg-white rounded-lg shadow-sm">
                <AdvancedReportGrid columnDefs={columnDefs} rowData={rowData} />
            </div>
        </div>
    );
};

export default LocationUtilizationReport;
