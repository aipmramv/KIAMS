import React, { useEffect, useState } from 'react';
import api from '../api';
import { Edit, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const User = () => {
    const [user, setUser] = useState(null);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '' });
    const navigate = useNavigate();
    const { showToast } = useToast();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/users/me');
                setUser(res.data);
                setFormData({ name: res.data.name, email: res.data.email });
            } catch (err) {
                console.error('Failed to fetch user', err);
                // if not authenticated, redirect to login
                navigate('/login');
            }
        };
        fetchUser();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        try {
            await api.put('/users/me', formData);
            setUser(prev => ({ ...prev, ...formData }));
            setEditing(false);
            showToast('Profile updated successfully!', 'success');
        } catch (err) {
            console.error('Failed to update user', err);
            showToast('Update failed. Please try again.', 'error');
        }
    };

    if (!user) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-slate-500">Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">My Profile</h2>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                {editing ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                            />
                        </div>
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={handleSave}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                <Save size={16} /> Save
                            </button>
                            <button
                                onClick={() => setEditing(false)}
                                className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                <X size={16} /> Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <p><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <button
                            onClick={() => setEditing(true)}
                            className="flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            <Edit size={16} /> Edit Profile
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default User;
