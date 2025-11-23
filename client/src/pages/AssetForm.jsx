import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, X, Upload } from 'lucide-react';
import api from '../api';
import { useToast } from '../context/ToastContext';

// Components defined outside to prevent re-renders losing focus
const SectionTitle = ({ title }) => (
    <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4 mt-6 first:mt-0">
        {title}
    </h3>
);

const InputField = ({ label, name, value, onChange, type = "text", required = false, placeholder = "", className = "" }) => (
    <div className={`flex flex-col gap-1.5 ${className}`}>
        <label className="text-sm font-medium text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            name={name}
            value={value || ''}
            onChange={onChange}
            required={required}
            placeholder={placeholder}
            className="px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all placeholder:text-slate-400"
        />
    </div>
);

const SelectField = ({ label, name, value, onChange, options, required = false, className = "", valueKey = '_id', labelKey = 'name' }) => (
    <div className={`flex flex-col gap-1.5 ${className}`}>
        <label className="text-sm font-medium text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <select
            name={name}
            value={value || ''}
            onChange={onChange}
            required={required}
            className="px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all bg-white"
        >
            <option value="">Select {label}</option>
            {options.map(opt => (
                <option key={typeof opt === 'object' ? opt[valueKey] : opt} value={typeof opt === 'object' ? opt[valueKey] : opt}>
                    {typeof opt === 'object' ? opt[labelKey] : opt}
                </option>
            ))}
        </select>
    </div>
);

const FileUpload = ({ label, name, onChange, selectedFile }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <div className="relative border-2 border-dashed border-slate-300 rounded-lg p-4 hover:bg-slate-50 transition-colors cursor-pointer text-center group">
            <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => onChange(name, e.target.files[0])}
                accept="image/*,application/pdf"
            />
            {selectedFile ? (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                    <span className="text-sm font-medium truncate max-w-[200px]">{selectedFile.name}</span>
                </div>
            ) : (
                <>
                    <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2 group-hover:text-blue-500 transition-colors" />
                    <p className="text-xs text-slate-500">Click or drag to upload</p>
                </>
            )}
        </div>
    </div>
);

const AssetForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { showToast } = useToast();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const [masterData, setMasterData] = useState({
        classifications: [],
        assetGroups: [],
        locations: [],
        departments: [],
        coordinators: [],
        statuses: [],
        conditions: []
    });

    const [files, setFiles] = useState({
        invoice: null,
        warranty_certificate: null,
        calibration_certificate: null,
        asset_photo: null
    });

    const [formData, setFormData] = useState({
        asset_number: '',
        km_number: '',
        description: '',
        classification: '',
        grouping: '',
        capitalization_date: '',
        asset_life: '',
        purchase_value: '',
        brand: '',
        model_number: '',
        serial_number: '',
        ledger_quantity: 1,
        custodian: '',
        current_user: '',
        department: '',
        asset_coordinator: '',
        team_tribe: '',
        ongoing_project: '',
        weekly_usage: '',
        location: '',
        floor: '',
        laboratory: '',
        current_status: '',
        verification_status: '',
        verified_on: '',
        usable_condition: '',
        working_condition: '',
        condition_comments: ''
    });

    useEffect(() => {
        fetchMasterData();
        if (isEditMode) {
            fetchAssetDetails();
        }
    }, [id]);

    const fetchAssetDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/assets/${id}`);
            const asset = response.data;

            // Format dates for input fields
            const formatDate = (dateString) => {
                if (!dateString) return '';
                return new Date(dateString).toISOString().split('T')[0];
            };

            setFormData({
                ...asset,
                capitalization_date: formatDate(asset.capitalization_date),
                verified_on: formatDate(asset.verified_on),
                classification: asset.classification?._id || asset.classification,
                grouping: asset.grouping?._id || asset.grouping,
                location: asset.location?._id || asset.location,
                department: asset.department?._id || asset.department,
                asset_coordinator: asset.asset_coordinator?._id || asset.asset_coordinator,
                current_status: asset.current_status?._id || asset.current_status,
                usable_condition: asset.usable_condition?._id || asset.usable_condition
            });
        } catch (error) {
            console.error('Error fetching asset details:', error);
            showToast('Failed to load asset details.', 'error');
            navigate('/assets');
        } finally {
            setLoading(false);
        }
    };

    const fetchMasterData = async () => {
        try {
            const [
                classificationsRes,
                assetGroupsRes,
                locationsRes,
                departmentsRes,
                coordinatorsRes,
                statusesRes,
                conditionsRes
            ] = await Promise.all([
                api.get('/classifications'),
                api.get('/asset-groups'),
                api.get('/locations'),
                api.get('/departments'),
                api.get('/coordinators'),
                api.get('/statuses'),
                api.get('/conditions')
            ]);

            setMasterData({
                classifications: classificationsRes.data,
                assetGroups: assetGroupsRes.data,
                locations: locationsRes.data,
                departments: departmentsRes.data,
                coordinators: coordinatorsRes.data,
                statuses: statusesRes.data,
                conditions: conditionsRes.data
            });
        } catch (error) {
            console.error('Error fetching master data:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (name, file) => {
        setFiles(prev => ({ ...prev, [name]: file }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });

        if (files.invoice) data.append('invoice', files.invoice);
        if (files.warranty_certificate) data.append('warranty_certificate', files.warranty_certificate);
        if (files.calibration_certificate) data.append('calibration_certificate', files.calibration_certificate);
        if (files.asset_photo) data.append('asset_photo', files.asset_photo);

        try {
            if (isEditMode) {
                await api.put(`/assets/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
                showToast('Asset updated successfully!', 'success');
            } else {
                await api.post('/assets', data, { headers: { 'Content-Type': 'multipart/form-data' } });
                showToast('Asset created successfully!', 'success');
            }
            navigate('/assets');
        } catch (error) {
            console.error('Error saving asset:', error);
            showToast('Failed to save asset. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto pb-10">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">{isEditMode ? 'Edit Asset' : 'Add New Asset'}</h2>
                    <p className="text-slate-500 text-sm mt-1">{isEditMode ? 'Update the details of the asset below' : 'Enter the details of the new asset below'}</p>
                </div>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/assets')}
                        className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors flex items-center gap-2"
                    >
                        <X size={16} /> Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-70"
                    >
                        {loading ? 'Saving...' : <><Save size={16} /> Save Asset</>}
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <form onSubmit={handleSubmit}>
                    {/* Core Identification */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <InputField
                            label="Asset Number"
                            name="asset_number"
                            value={formData.asset_number}
                            onChange={handleChange}
                            placeholder="Enter asset number"
                        />
                        <InputField
                            label="KM Number"
                            name="km_number"
                            value={formData.km_number}
                            onChange={handleChange}
                            required
                            placeholder="Enter KM number"
                        />
                        <div className="flex flex-col gap-1.5 md:col-span-3">
                            <label className="text-sm font-medium text-slate-700">Asset Description <span className="text-red-500">*</span></label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                rows="3"
                                placeholder="Enter detailed description of the asset"
                                className="px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all placeholder:text-slate-400 resize-none"
                            />
                        </div>
                    </div>

                    {/* Classification & Grouping */}
                    <SectionTitle title="Classification & Grouping" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <SelectField
                            label="Asset Classification"
                            name="classification"
                            value={formData.classification}
                            onChange={handleChange}
                            required
                            options={masterData.classifications}
                        />
                        <SelectField
                            label="Asset Grouping"
                            name="grouping"
                            value={formData.grouping}
                            onChange={handleChange}
                            options={masterData.assetGroups}
                        />
                    </div>

                    {/* Financial & Lifecycle */}
                    <SectionTitle title="Financial & Lifecycle" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <InputField
                            label="Capitalization Date"
                            name="capitalization_date"
                            value={formData.capitalization_date}
                            onChange={handleChange}
                            type="date"
                        />
                        <InputField
                            label="Asset Life (Years)"
                            name="asset_life"
                            value={formData.asset_life}
                            onChange={handleChange}
                            type="number"
                            placeholder="e.g. 5"
                        />
                        <InputField
                            label="Purchase Value (INR)"
                            name="purchase_value"
                            value={formData.purchase_value}
                            onChange={handleChange}
                            type="number"
                            required
                            placeholder="0.00"
                        />
                    </div>

                    {/* Details & Specification */}
                    <SectionTitle title="Details & Specification" />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <InputField
                            label="Brand Name"
                            name="brand"
                            value={formData.brand}
                            onChange={handleChange}
                            placeholder="e.g. Dell"
                        />
                        <InputField
                            label="Model No."
                            name="model_number"
                            value={formData.model_number}
                            onChange={handleChange}
                            placeholder="e.g. XPS 15"
                        />
                        <InputField
                            label="Product Serial No."
                            name="serial_number"
                            value={formData.serial_number}
                            onChange={handleChange}
                            placeholder="Enter serial no."
                        />
                        <InputField
                            label="Ledger Quantity"
                            name="ledger_quantity"
                            value={formData.ledger_quantity}
                            onChange={handleChange}
                            type="number"
                            placeholder="1"
                        />
                    </div>

                    {/* Custody & Usage */}
                    <SectionTitle title="Custody & Usage" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <InputField
                            label="Person Responsible (Custodian)"
                            name="custodian"
                            value={formData.custodian}
                            onChange={handleChange}
                            placeholder="Enter name"
                        />
                        <InputField
                            label="Current User"
                            name="current_user"
                            value={formData.current_user}
                            onChange={handleChange}
                            placeholder="Enter name"
                        />
                        <SelectField
                            label="Department"
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            options={masterData.departments}
                        />
                        <SelectField
                            label="Asset Co-ordinator"
                            name="asset_coordinator"
                            value={formData.asset_coordinator}
                            onChange={handleChange}
                            options={masterData.coordinators}
                        />
                        <InputField
                            label="Team / Tribe"
                            name="team_tribe"
                            value={formData.team_tribe}
                            onChange={handleChange}
                            placeholder="Team name"
                        />
                        <InputField
                            label="On-going Project"
                            name="ongoing_project"
                            value={formData.ongoing_project}
                            onChange={handleChange}
                            placeholder="Project name"
                        />
                        <InputField
                            label="Weekly Usage (Days)"
                            name="weekly_usage"
                            value={formData.weekly_usage}
                            onChange={handleChange}
                            type="number"
                            placeholder="e.g. 5"
                        />
                    </div>

                    {/* Location */}
                    <SectionTitle title="Location" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <SelectField
                            label="Location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            options={masterData.locations}
                        />
                        <InputField
                            label="Floor"
                            name="floor"
                            value={formData.floor}
                            onChange={handleChange}
                            placeholder="e.g. 2nd Floor"
                        />
                        <InputField
                            label="Laboratory"
                            name="laboratory"
                            value={formData.laboratory}
                            onChange={handleChange}
                            placeholder="Lab name (if any)"
                        />
                    </div>

                    {/* Verification & Condition */}
                    <SectionTitle title="Verification & Condition" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <SelectField
                            label="Current Status"
                            name="current_status"
                            value={formData.current_status}
                            onChange={handleChange}
                            options={masterData.statuses}
                        />
                        <SelectField
                            label="Verification Status"
                            name="verification_status"
                            value={formData.verification_status}
                            onChange={handleChange}
                            options={['Verified', 'Pending', 'Failed']}
                        />
                        <InputField
                            label="Verified On"
                            name="verified_on"
                            value={formData.verified_on}
                            onChange={handleChange}
                            type="date"
                        />
                        <SelectField
                            label="Usable Condition"
                            name="usable_condition"
                            value={formData.usable_condition}
                            onChange={handleChange}
                            options={masterData.conditions}
                        />
                        <SelectField
                            label="Working Condition"
                            name="working_condition"
                            value={formData.working_condition}
                            onChange={handleChange}
                            options={['Working', 'Not Working', 'Partially Working']}
                        />
                        <div className="flex flex-col gap-1.5 md:col-span-3">
                            <label className="text-sm font-medium text-slate-700">Condition Comments</label>
                            <textarea
                                name="condition_comments"
                                value={formData.condition_comments}
                                onChange={handleChange}
                                rows="2"
                                placeholder="Any additional comments on condition..."
                                className="px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm transition-all placeholder:text-slate-400 resize-none"
                            />
                        </div>
                    </div>

                    {/* Attachments */}
                    <SectionTitle title="Attachments" />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <FileUpload
                            label="Invoice"
                            name="invoice"
                            onChange={handleFileChange}
                            selectedFile={files.invoice}
                        />
                        <FileUpload
                            label="Warranty Certificate"
                            name="warranty_certificate"
                            onChange={handleFileChange}
                            selectedFile={files.warranty_certificate}
                        />
                        <FileUpload
                            label="Calibration Certificate"
                            name="calibration_certificate"
                            onChange={handleFileChange}
                            selectedFile={files.calibration_certificate}
                        />
                        <FileUpload
                            label="Asset Photo"
                            name="asset_photo"
                            onChange={handleFileChange}
                            selectedFile={files.asset_photo}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssetForm;
