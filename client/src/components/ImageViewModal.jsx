import React, { useState } from 'react';
import { X, Download, FileText, Image as ImageIcon } from 'lucide-react';

const ImageViewModal = ({ asset, onClose }) => {
    const [activeTab, setActiveTab] = useState('photo');

    if (!asset) return null;

    const API_BASE_URL = 'http://localhost:5000';

    const attachments = [
        {
            id: 'photo',
            label: 'Asset Photo',
            url: asset.asset_photo_url,
            icon: ImageIcon,
            type: 'image'
        },
        {
            id: 'invoice',
            label: 'Invoice',
            url: asset.invoice_url,
            icon: FileText,
            type: 'document'
        },
        {
            id: 'warranty',
            label: 'Warranty Certificate',
            url: asset.warranty_certificate_url,
            icon: FileText,
            type: 'document'
        },
        {
            id: 'calibration',
            label: 'Calibration Certificate',
            url: asset.calibration_certificate_url,
            icon: FileText,
            type: 'document'
        },
    ];

    const activeAttachment = attachments.find(att => att.id === activeTab);
    const hasAttachment = activeAttachment && activeAttachment.url;

    const handleDownload = (url, filename) => {
        const link = document.createElement('a');
        link.href = `${API_BASE_URL}/${url}`;
        link.download = filename || 'download';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl mx-4 overflow-hidden animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <div>
                        <h3 className="font-semibold text-slate-800 text-lg">Asset Attachments</h3>
                        <p className="text-sm text-slate-500 mt-0.5">{asset.km_number} - {asset.description}</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md hover:bg-slate-200">
                        <X size={24} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-slate-200 bg-white">
                    <div className="flex gap-1 px-6">
                        {attachments.map((att) => {
                            const Icon = att.icon;
                            return (
                                <button
                                    key={att.id}
                                    onClick={() => setActiveTab(att.id)}
                                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative ${activeTab === att.id
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-slate-500 hover:text-slate-700'
                                        } ${!att.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    disabled={!att.url}
                                >
                                    <Icon size={16} />
                                    {att.label}
                                    {!att.url && <span className="text-xs text-slate-400">(Not uploaded)</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 min-h-[400px] max-h-[600px] overflow-auto bg-slate-50">
                    {hasAttachment ? (
                        <div className="space-y-4">
                            {activeAttachment.type === 'image' || activeAttachment.url?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                <div className="flex flex-col items-center">
                                    <img
                                        src={`${API_BASE_URL}/${activeAttachment.url}`}
                                        alt={activeAttachment.label}
                                        className="max-w-full max-h-[500px] rounded-lg shadow-lg object-contain bg-white"
                                        onError={(e) => {
                                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f1f5f9" width="200" height="200"/%3E%3Ctext fill="%2394a3b8" font-family="sans-serif" font-size="16" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not found%3C/text%3E%3C/svg%3E';
                                        }}
                                    />
                                    <button
                                        onClick={() => handleDownload(activeAttachment.url, `${asset.km_number}-${activeAttachment.label}`)}
                                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                                    >
                                        <Download size={16} />
                                        Download {activeAttachment.label}
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <FileText className="mx-auto h-16 w-16 text-slate-300 mb-4" />
                                    <p className="text-slate-600 font-medium mb-2">{activeAttachment.label}</p>
                                    <p className="text-sm text-slate-500 mb-4">Preview not available for this file type</p>
                                    <button
                                        onClick={() => handleDownload(activeAttachment.url, `${asset.km_number}-${activeAttachment.label}`)}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                                    >
                                        <Download size={16} />
                                        Download File
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                                <ImageIcon className="text-slate-400" size={40} />
                            </div>
                            <p className="text-slate-600 font-medium text-lg">No {activeAttachment?.label} Uploaded</p>
                            <p className="text-slate-500 text-sm mt-2">This attachment has not been uploaded yet.</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 font-medium text-sm transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImageViewModal;
