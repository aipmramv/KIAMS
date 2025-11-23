import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileCheck } from 'lucide-react';
import api from '../../api';
import { useToast } from '../../context/ToastContext';

const CreateVerificationPlan = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [planName, setPlanName] = useState('');
    const [filters, setFilters] = useState({ department: '', location: '', classification: '', status: '' });
    const [masterData, setMasterData] = useState({ departments: [], locations: [], classifications: [], statuses: [] });
    const [previewCount, setPreviewCount] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        try {
            const [depts, locs, classifs, stats] = await Promise.all([
                api.get('/departments'), api.get('/locations'), api.get('/classifications'), api.get('/statuses')
            ]);
            setMasterData({ departments: depts.data, locations: locs.data, classifications: classifs.data, statuses: stats.data });
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handlePreview = async () => {
        try {
            const query = Object.keys(filters).reduce((acc, key) => {
                if (filters[key]) acc[key] = filters[key];
                return acc;
            }, {});
            const response = await api.get('/assets', { params: query });
            setPreviewCount(response.data.length);
        } catch (error) {
            console.error('Error previewing:', error);
        }
    };

    const handleCreate = async () => {
        setLoading(true);
        try {
            // Clean filters - remove empty string values
            const cleanedFilters = Object.keys(filters).reduce((acc, key) => {
                if (filters[key] && filters[key] !== '') {
                    acc[key] = filters[key];
                }
                return acc;
            }, {});

            await api.post('/verification-plans', { plan_name: planName, filters: cleanedFilters });
            showToast('Verification plan created successfully!', 'success');
            navigate('/verification');
        } catch (error) {
            console.error('Error creating plan:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to create plan';
            showToast(`Error: ${errorMessage}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Create Verification Plan</h2>
                    <p className="text-slate-500 text-sm mt-1">Define filters to generate asset verification plan</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-8 space-y-6">
                <div>
                    <label className="text-sm font-medium text-slate-700">Plan Name *</label>
                    <input
                        type="text"
                        value={planName}
                        onChange={(e) => setPlanName(e.target.value)}
                        className="mt-1 w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                        placeholder="e.g., Q4 2023 Asset Verification"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium text-slate-700">Department</label>
                        <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                            <option value="">All Departments</option>
                            {masterData.departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">Location</label>
                        <select value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                            <option value="">All Locations</option>
                            {masterData.locations.map(l => <option key={l._id} value={l._id}>{l.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">Classification</label>
                        <select value={filters.classification} onChange={(e) => setFilters({ ...filters, classification: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                            <option value="">All Classifications</option>
                            {masterData.classifications.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700">Status</label>
                        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="mt-1 w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white">
                            <option value="">All Statuses</option>
                            {masterData.statuses.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>

                <button onClick={handlePreview} className="px-6 py-2.5 bg-slate-600 text-white rounded-lg hover:bg-slate-700">
                    Preview Matching Assets
                </button>

                {previewCount > 0 && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-blue-800 font-medium">{previewCount} assets match the selected filters</p>
                    </div>
                )}

                <div className="flex justify-end gap-4 pt-6 border-t">
                    <button onClick={() => navigate('/verification')} className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
                        Cancel
                    </button>
                    <button onClick={handleCreate} disabled={!planName || loading} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                        <Plus size={18} /> {loading ? 'Creating...' : 'Create Plan'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateVerificationPlan;
