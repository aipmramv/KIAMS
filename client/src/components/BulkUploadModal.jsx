import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, Check, AlertCircle, Download, Loader } from 'lucide-react';
import * as XLSX from 'xlsx';
import api from '../api';

const BulkUploadModal = ({ isOpen, onClose, onSuccess }) => {
    const [step, setStep] = useState(1); // 1: Upload, 2: Preview, 3: Result
    const [file, setFile] = useState(null);
    const [parsedData, setParsedData] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleDownloadTemplate = () => {
        const templateData = [
            {
                km_number: 'KM001',
                asset_number: 'AST001',
                description: 'Dell Latitude 5420',
                purchase_value: 1200,
                brand: 'Dell',
                model_number: '5420',
                serial_number: 'SN123456',
                capitalization_date: '2023-01-15'
            }
        ];

        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Template");
        XLSX.writeFile(wb, "asset_upload_template.xlsx");
    };

    const handleFileUpload = (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        setError('');

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (data.length === 0) {
                    setError('The uploaded file is empty.');
                    return;
                }

                setParsedData(data);
                setStep(2);
            } catch (err) {
                console.error("Error parsing file:", err);
                setError('Failed to parse file. Please ensure it is a valid Excel file.');
            }
        };
        reader.readAsBinaryString(selectedFile);
    };

    const handleUpload = async () => {
        setUploading(true);
        setError('');

        try {
            // Transform data if necessary (e.g., date formats)
            const formattedData = parsedData.map(item => ({
                ...item,
                // Ensure numbers are actually numbers
                purchase_value: Number(item.purchase_value) || 0,
                // Basic date handling if needed, though backend handles ISO strings well
            }));

            const response = await api.post('/assets/bulk', formattedData);
            setResults(response.data.results);
            setStep(3);
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error("Upload error:", err);
            setError(err.response?.data?.message || 'Failed to upload assets.');
        } finally {
            setUploading(false);
        }
    };

    const resetModal = () => {
        setStep(1);
        setFile(null);
        setParsedData([]);
        setResults(null);
        setError('');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Upload size={20} className="text-blue-600" />
                        Bulk Asset Upload
                    </h3>
                    <button onClick={resetModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-start gap-2">
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                                <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                                    <FileSpreadsheet size={18} />
                                    Step 1: Download Template
                                </h4>
                                <p className="text-sm text-blue-600 mb-3">
                                    Use our standard template to ensure your data is formatted correctly.
                                </p>
                                <button
                                    onClick={handleDownloadTemplate}
                                    className="text-sm bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-md hover:bg-blue-50 transition-colors flex items-center gap-2 font-medium shadow-sm"
                                >
                                    <Download size={14} />
                                    Download Excel Template
                                </button>
                            </div>

                            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer relative group">
                                <input
                                    type="file"
                                    accept=".xlsx, .xls, .csv"
                                    onChange={handleFileUpload}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center gap-3 pointer-events-none">
                                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-blue-100 group-hover:text-blue-500 transition-colors">
                                        <Upload size={24} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-700">Click to upload or drag and drop</p>
                                        <p className="text-sm text-slate-400 mt-1">Excel (.xlsx) or CSV files</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-slate-800">Preview Data</h4>
                                <span className="text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                    {parsedData.length} records found
                                </span>
                            </div>

                            <div className="border border-slate-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-600 font-medium sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2 border-b">KM No.</th>
                                            <th className="px-4 py-2 border-b">Description</th>
                                            <th className="px-4 py-2 border-b">Value</th>
                                            <th className="px-4 py-2 border-b">Brand</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {parsedData.slice(0, 5).map((row, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-2">{row.km_number || '-'}</td>
                                                <td className="px-4 py-2">{row.description || '-'}</td>
                                                <td className="px-4 py-2">{row.purchase_value || '-'}</td>
                                                <td className="px-4 py-2">{row.brand || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {parsedData.length > 5 && (
                                    <div className="px-4 py-2 bg-slate-50 text-xs text-center text-slate-500 border-t">
                                        ...and {parsedData.length - 5} more rows
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 3 && results && (
                        <div className="text-center py-4">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-800 mb-2">Upload Complete</h4>
                            <div className="flex justify-center gap-4 mb-6">
                                <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg border border-green-100">
                                    <span className="block text-2xl font-bold">{results.success}</span>
                                    <span className="text-xs font-medium uppercase">Successful</span>
                                </div>
                                <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg border border-red-100">
                                    <span className="block text-2xl font-bold">{results.failed}</span>
                                    <span className="text-xs font-medium uppercase">Failed</span>
                                </div>
                            </div>

                            {results.errors.length > 0 && (
                                <div className="text-left bg-slate-50 rounded-lg border border-slate-200 p-4 max-h-40 overflow-y-auto">
                                    <h5 className="font-semibold text-slate-700 mb-2 text-sm">Error Details:</h5>
                                    <ul className="space-y-1">
                                        {results.errors.map((err, idx) => (
                                            <li key={idx} className="text-xs text-red-600 flex gap-2">
                                                <span className="font-mono text-slate-400">Row {err.index + 1}:</span>
                                                {err.error}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    {step === 1 && (
                        <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium">
                            Cancel
                        </button>
                    )}

                    {step === 2 && (
                        <>
                            <button
                                onClick={() => setStep(1)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
                                disabled={uploading}
                            >
                                Back
                            </button>
                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-70"
                            >
                                {uploading ? <Loader size={16} className="animate-spin" /> : <Upload size={16} />}
                                {uploading ? 'Uploading...' : 'Confirm Upload'}
                            </button>
                        </>
                    )}

                    {step === 3 && (
                        <button
                            onClick={resetModal}
                            className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg transition-colors text-sm font-medium"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BulkUploadModal;
