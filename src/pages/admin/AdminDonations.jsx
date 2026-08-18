import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import {
    Heart,
    Search,
    Filter,
    Download,
    RefreshCcw,
    MoreHorizontal,
    Trash2,
    CheckCircle2,
    XCircle,
    Clock,
    Phone,
    Mail,
    Calendar,
    ArrowUpRight,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminDonations = () => {
  const { user } = useAuth();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/donations');
            if (response.data.success) {
                setDonations(response.data.data);
            }
        } catch (error) {
            toast.error('Failed to fetch donations');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            const response = await api.patch(`/admin/donations/${id}/status`, { status });
            if (response.data.success) {
                toast.success(`Status updated to ${status}`);
                fetchDonations();
            }
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this donation request?')) return;
        try {
            const response = await api.delete(`/admin/donations/${id}`);
            if (response.data.success) {
                toast.success('Donation request deleted');
                fetchDonations();
            }
        } catch (error) {
            toast.error('Failed to delete request');
        }
    };

    const filteredDonations = donations.filter(d => {
        const matchesSearch = d.donorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.phone.includes(searchQuery);
        const matchesStatus = filterStatus === 'All' || d.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Completed': return 'bg-green-50 text-green-700 border-green-100';
            case 'Cancelled': return 'bg-red-50 text-red-700 border-red-100';
            default: return 'bg-orange-50 text-orange-700 border-orange-100';
        }
    };

    return (
        <div className="space-y-8">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase mb-2">
                        Donation <span className="text-green-900">Requests</span>
                    </h1>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                        Manage donor contributions and offline payment verification
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={fetchDonations}
                        className="p-3 bg-white border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all text-gray-400 hover:text-gray-900"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200">
                        <Download size={16} /> Export Report
                    </button>
                </div>
            </div>

            {/* Filters/Search Area */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-3xl outline-none focus:border-green-900 transition-all shadow-sm"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-3xl outline-none focus:border-green-900 transition-all shadow-sm appearance-none font-bold text-sm text-gray-600"
                    >
                        <option value="All">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
                <div className="bg-green-50 rounded-3xl p-4 flex items-center justify-between border border-green-100">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-green-900 uppercase">Total Collected</span>
                        <span className="text-xl font-black text-gray-900">₹{donations.filter(d => d.status === 'Completed').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</span>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-green-900 shadow-sm">
                        <Heart size={24} className="fill-green-900" />
                    </div>
                </div>
            </div>

            {/* List/Table */}
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-100/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-b border-gray-50">
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Donor</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Purpose & Amount</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <Loader2 className="w-10 h-10 text-green-900 animate-spin" />
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Syncing Donations...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredDonations.length > 0 ? (
                                filteredDonations.map((donation) => (
                                    <motion.tr
                                        layout
                                        key={donation._id}
                                        className="group hover:bg-gray-50/50 transition-all duration-300"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-black text-gray-400 text-sm tracking-tighter uppercase group-hover:scale-110 transition-transform">
                                                    {donation.donorName[0]}
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">{donation.donorName}</h3>
                                                    <div className="flex items-center gap-3 mt-1.5 grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all">
                                                        <div className="flex items-center gap-1">
                                                            <Mail size={12} className="text-indigo-400" />
                                                            <span className="text-[10px] font-bold text-gray-500">{donation.email}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Phone size={12} className="text-green-400" />
                                                            <span className="text-[10px] font-bold text-gray-500">{donation.phone}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-gray-900 uppercase tracking-tight">{donation.purpose}</span>
                                                <span className="text-lg font-black text-green-900 mt-0.5">₹{donation.amount.toLocaleString()}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`inline-flex px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(donation.status)}`}>
                                                {donation.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-1.5 text-gray-400">
                                                    <Calendar size={12} />
                                                    <span className="text-[10px] font-bold uppercase">{new Date(donation.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <span className="text-[10px] font-bold text-gray-300 mt-1 uppercase tracking-widest">
                                                    {new Date(donation.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {donation.status === 'Pending' && hasPermission(user, 'donations:update') && (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateStatus(donation._id, 'Completed')}
                                                            className="p-3 bg-white hover:bg-green-600 rounded-2xl border border-gray-100 hover:border-green-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-green-100"
                                                            title="Mark as Completed"
                                                        >
                                                            <CheckCircle2 size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(donation._id, 'Cancelled')}
                                                            className="p-3 bg-white hover:bg-orange-600 rounded-2xl border border-gray-100 hover:border-orange-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-orange-100"
                                                            title="Reject/Cancel"
                                                        >
                                                            <XCircle size={18} />
                                                        </button>
                                                    </>
                                                )}
                                                {hasPermission(user, 'donations:delete') && (
                                                    <button
                                                        onClick={() => handleDelete(donation._id)}
                                                        className="p-3 bg-white hover:bg-red-600 rounded-2xl border border-gray-100 hover:border-red-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-red-100"
                                                        title="Delete Request"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 grayscale opacity-30">
                                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center border border-dashed border-gray-200">
                                                <Heart size={48} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">No Donations Found</h3>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1 text-center">Your filter or search yielded no results</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDonations;