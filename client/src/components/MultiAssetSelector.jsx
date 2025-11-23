import React, { useState, useEffect } from 'react';
import { X, Plus, Search } from 'lucide-react';
import api from '../api';

const MultiAssetSelector = ({ selectedAssets = [], onAssetsChange, label = "Select Assets" }) => {
    const [allAssets, setAllAssets] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const response = await api.get('/assets');
            setAllAssets(response.data);
        } catch (error) {
            console.error('Error fetching assets:', error);
        }
    };

    const filteredAssets = allAssets.filter(asset => {
        const matchesSearch = !searchTerm ||
            asset.km_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const notSelected = !selectedAssets.find(selected => selected._id === asset._id);
        return matchesSearch && notSelected;
    });

    const handleAddAsset = (asset) => {
        onAssetsChange([...selectedAssets, asset]);
        setSearchTerm('');
        setShowDropdown(false);
    };

    const handleRemoveAsset = (assetId) => {
        onAssetsChange(selectedAssets.filter(asset => asset._id !== assetId));
    };

    return (
        <div className="flex flex-col gap-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">
                {label} <span className="text-slate-500">({selectedAssets.length} selected)</span>
            </label>

            {selectedAssets.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                    {selectedAssets.map(asset => (
                        <div key={asset._id} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 text-sm">
                            <span className="font-medium">{asset.km_number}</span>
                            <span className="text-blue-500">-</span>
                            <span className="truncate max-w-[200px]">{asset.description}</span>
                            <button type="button" onClick={() => handleRemoveAsset(asset._id)} className="ml-1 p-0.5 hover:bg-blue-200 rounded transition-colors">
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="relative">
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search assets..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setShowDropdown(true); }}
                            onFocus={() => setShowDropdown(true)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm"
                        />
                    </div>
                    <button type="button" onClick={() => setShowDropdown(!showDropdown)} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium">
                        <Plus size={18} /> Add
                    </button>
                </div>

                {showDropdown && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                        <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                            {filteredAssets.length === 0 ? (
                                <div className="p-4 text-center text-slate-500">No available assets</div>
                            ) : (
                                filteredAssets.map(asset => (
                                    <button key={asset._id} type="button" onClick={() => handleAddAsset(asset)} className="w-full px-4 py-3 hover:bg-blue-50 text-left border-b border-slate-100 last:border-0">
                                        <div className="font-medium text-slate-800">{asset.km_number}</div>
                                        <div className="text-sm text-slate-500 truncate">{asset.description}</div>
                                    </button>
                                ))
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default MultiAssetSelector;
