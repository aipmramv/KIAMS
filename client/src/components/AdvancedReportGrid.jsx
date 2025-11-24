// src/components/AdvancedReportGrid.jsx
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
import React, { useCallback, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { Download, Columns } from 'lucide-react';

/**
 * AdvancedReportGrid
 * A reusable wrapper around ag-Grid providing:
 *  - Column tool panel (add/hide)
 *  - Sorting, filtering
 *  - Column reordering (drag)
 *  - Row grouping & pivot (enterprise features, fallback to community)
 *  - CSV/Excel export buttons
 *
 * Props:
 *  - columnDefs: array of column definitions for ag-Grid
 *  - rowData: array of row objects
 *  - gridOptions: optional extra grid options
 */
const AdvancedReportGrid = ({ columnDefs, rowData, gridOptions = {} }) => {
    const gridRef = useRef(null);

    const defaultColDef = useMemo(
        () => ({
            sortable: true,
            filter: true,
            resizable: true,
        }),
        []
    );

    const onExportCsv = useCallback(() => {
        if (gridRef.current) {
            gridRef.current.api.exportDataAsCsv();
        }
    }, []);

    const onExportExcel = useCallback(() => {
        if (gridRef.current && gridRef.current.api.exportDataAsExcel) {
            gridRef.current.api.exportDataAsExcel();
        } else {
            // Fallback to CSV if enterprise export not available
            onExportCsv();
        }
    }, [onExportCsv]);

    const [showColumnMenu, setShowColumnMenu] = React.useState(false);
    const [columns, setColumns] = React.useState([]);
    const [gridApi, setGridApi] = React.useState(null);

    const onGridReady = (params) => {
        setGridApi(params.api);
        setColumns(params.api.getColumns() || []);
    };

    const toggleColumn = (colId) => {
        if (!gridApi) return;
        const col = gridApi.getColumn(colId);
        if (col) {
            gridApi.setGridOption('columnDefs', gridApi.getGridOption('columnDefs').map(c => {
                if (c.field === col.getColDef().field || c.colId === colId) {
                    return { ...c, hide: !c.hide };
                }
                return c;
            }));
            // In v34, we might need to use setColumnsVisible or just update state if we controlled columnDefs.
            // But simpler: use setColumnVisible
            gridApi.setColumnVisible(colId, !col.isVisible());
            setColumns(gridApi.getColumns() || []); // Force re-render
        }
    };

    return (
        <div className="w-full h-full flex flex-col relative">
            <div className="flex justify-end gap-2 mb-2">
                <div className="relative">
                    <button
                        onClick={() => setShowColumnMenu(!showColumnMenu)}
                        className="flex items-center gap-1 px-3 py-1 bg-slate-600 text-white rounded hover:bg-slate-700 transition"
                    >
                        <Columns size={16} /> Columns
                    </button>
                    {showColumnMenu && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-md shadow-lg z-10 p-2 max-h-60 overflow-y-auto">
                            {columns.map(col => (
                                <div key={col.getColId()} className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer" onClick={() => toggleColumn(col.getColId())}>
                                    <input
                                        type="checkbox"
                                        checked={col.isVisible()}
                                        readOnly
                                        className="rounded text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-slate-700">{col.getColDef().headerName || col.getColId()}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <button
                    onClick={onExportCsv}
                    className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                    <Download size={16} /> CSV
                </button>
                <button
                    onClick={onExportExcel}
                    className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition"
                >
                    <Download size={16} /> Excel
                </button>
            </div>
            <div className="flex-1 ag-theme-alpine" style={{ height: '100%' }}>
                <AgGridReact
                    ref={gridRef}
                    rowData={rowData}
                    columnDefs={columnDefs}
                    defaultColDef={defaultColDef}
                    pagination={true}
                    paginationPageSize={20}
                    theme="legacy"
                    onGridReady={onGridReady}
                    {...gridOptions}
                />
            </div>
        </div>
    );
};

export default AdvancedReportGrid;
