import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import {
    Search,
    RefreshCcw,
    ShoppingBag,
    CreditCard,
    Clock,
    ChevronRight,
    Calendar,
    User,
    ExternalLink,
    Trash2,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';


const AdminEnrollments = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const filterType = searchParams.get('type'); // 'course', 'event', 'program'

    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchEnrollments();
    }, []);
    useEffect(() => {
    if (enrollments.length > 0) {
        const bad = enrollments.find(e => !e.courseTitle);
        if (bad) {
            console.warn("Enrollment missing courseTitle:", bad);
        }
    }
}, [enrollments]);

    const fetchEnrollments = async () => {
    setLoading(true);
    try {
        const response = await api.get('/admin/enrollments');
        const normalized = response.data.data.map(enr => ({
            ...enr,
            price: Number(enr.price) || 0,           // fix once here
            courseTitle:
                enr.enrolledItemTitle ||
                enr.course?.title?.en ||
                enr.course?.title?.hi ||
                enr.course?.title?.gu ||
                '—',
            enrolledItemType: enr.enrolledItemType || 'course',
            status: enr.status || 'unknown',
        }));
        setEnrollments(normalized);
    } catch (error) {
        toast.error('Failed to fetch enrollments');
        console.error(error);
    } finally {
        setLoading(false);
    }
}

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.put(`/admin/enrollments/${id}`, { status });
            toast.success(`Status updated to ${status}`);
            fetchEnrollments();
        } catch (error) {
            toast.error('Update failed');
        }
    };


    const handleCompleteEnrollment = async (enrollment) => {
        if (!window.confirm(`Are you sure you want to complete the enrollment for ${enrollment.customerInfo?.firstName}? This will convert the draft order to a real order in Shopify.`)) return;

        // If it's a draft order synced from Shopify
        if (enrollment.shopifyDraftOrderId) {
            try {
                // Call Shopify complete endpoint
                await api.post(`/site/shopify/draft-orders/${enrollment.shopifyDraftOrderId}/complete`);
                toast.success('Draft order completed and converted to real order');
                fetchEnrollments();
            } catch (error) {
                console.error(error);
                toast.error(error.response?.data?.message || 'Failed to complete draft order');
            }
        } else {
            // Fallback for manual enrollments (if any) that don't have shopify draft order
            handleUpdateStatus(enrollment._id, 'completed');
        }
    };

    // const filteredEnrollments = enrollments.filter(e => {
    //     const matchesSearch =
    //         e.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //         (e.customerInfo?.firstName + ' ' + e.customerInfo?.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
    //         e.customerInfo?.email.toLowerCase().includes(searchTerm.toLowerCase());

    //     const matchesStatus = statusFilter === 'all' || e.status === statusFilter;

    //     return matchesSearch && matchesStatus;
    // });
const filteredEnrollments = enrollments.filter(e => {
    if (!e) return false;

    const searchLower = searchTerm.toLowerCase();

    const course = String(e.courseTitle ?? '').toLowerCase();
    const type = String(e.enrolledItemType ?? '').toLowerCase();
    const email  = String(e.customerInfo?.email ?? '').toLowerCase();

    const name =
        String(e.customerInfo?.firstName ?? '') + ' ' +
        String(e.customerInfo?.lastName ?? '');

    const customerName = name.toLowerCase().trim();

    return (
        (course.includes(searchLower) ||
        type.includes(searchLower) ||
        customerName.includes(searchLower) ||
        email.includes(searchLower)) && 
        (statusFilter === 'all' || e.status === statusFilter) &&
        (!filterType || e.enrolledItemType === filterType)
    );
});
   const getStatusColor = (status) => {
    const s = (status ?? '').toLowerCase();
    switch (s) {
        case 'completed': return 'bg-green-50 text-green-700 border-green-100';
        case 'pending':   return 'bg-yellow-50 text-yellow-700 border-yellow-100';
        case 'cancelled': return 'bg-red-50 text-red-700 border-red-100';
        default:          return 'bg-gray-50 text-gray-600 border-gray-100';
    }
};

    return (
        <div className="space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
                        {filterType ? `${filterType} Enrollments` : 'Enrollments'}
                    </h1>
                    <p className="text-gray-500 font-medium">
                        {filterType ? `Managing registrations for ${filterType} registrations.` : 'Manage and track website workshop registrations.'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchEnrollments}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            {!loading && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
                            <ShoppingBag size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Total Registrations</p>
                            <p className="text-2xl font-black text-gray-900">{enrollments.length}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Potential Revenue</p>
                            <p className="text-2xl font-black text-gray-900">
                                ₹{enrollments.reduce((acc, e) => acc + (parseFloat(e.pricePaid) || 0), 0).toLocaleString('en-IN')}
                            </p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Active Contact</p>
                            <p className="text-2xl font-black text-gray-900">
                                {enrollments.filter(e => e.status === 'active').length}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by course, name or email..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-3 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm font-bold text-gray-600 cursor-pointer focus:bg-white"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Type</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Contact</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Shopify</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="7" className="px-6 py-8">
                                            <div className="h-8 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                filteredEnrollments.length > 0 ? (
                                    filteredEnrollments.map(enrollment => (
                                        <tr key={enrollment._id} className="group hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-5 max-w-[250px]">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-gray-900 group-hover:text-green-600 transition-colors line-clamp-1">
                                                        {enrollment.courseTitle}
                                                    </span>
                                                    <span className="text-[10px] font-black text-gray-400">
                                                        ₹{(enrollment.pricePaid ?? 0).toLocaleString('en-IN')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border bg-gray-50 text-gray-600 border-gray-100">
                                                    {enrollment.enrolledItemType}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-gray-400 text-[10px] uppercase">
                                                        {enrollment.customerInfo?.firstName?.[0]}{enrollment.customerInfo?.lastName?.[0]}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900 leading-tight">
                                                            {enrollment.customerInfo?.firstName} {enrollment.customerInfo?.lastName}
                                                        </span>
                                                        <span className="text-[11px] text-gray-400 font-medium">
                                                            {enrollment.customerInfo?.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-xs font-bold text-gray-600">{enrollment.customerInfo?.phone}</span>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
                                                        <Calendar size={12} />
                                                        {new Date(enrollment.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                {enrollment.shopifyOrderId ? (
                                                    <a
                                                        href={`https://${import.meta.env.VITE_SHOPIFY_STORE_URL}/admin/orders/${enrollment.shopifyOrderId}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-black text-green-700 hover:text-green-900 transition-colors"
                                                    >
                                                        {enrollment.shopifyOrderName || `#${enrollment.shopifyOrderId}`}
                                                        <ExternalLink size={12} />
                                                    </a>
                                                ) : enrollment.shopifyDraftOrderId ? (
                                                    <a
                                                        href={`https://${import.meta.env.VITE_SHOPIFY_STORE_URL}/admin/draft_orders/${enrollment.shopifyDraftOrderId}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-800 transition-colors"
                                                    >
                                                        {enrollment.shopifyDraftOrderName}
                                                        <ExternalLink size={12} />
                                                    </a>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Failed Sync</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className={`inline-flex-500 items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getStatusColor(enrollment.paymentInfo.status)}`}>
                                                    {enrollment.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {enrollment.paymentInfo.status === 'pending' && hasPermission(user, 'enrollments:update') && (
                                                        <button
                                                            onClick={() => handleCompleteEnrollment(enrollment)}
                                                            title="Mark Completed"
                                                            className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-all border border-green-100"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                    )}
                                                    {enrollment.status !== 'cancelled' && hasPermission(user, 'enrollments:update') && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(enrollment._id, 'cancelled')}
                                                            title="Cancel Enrollment"
                                                            className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all border border-red-100"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-20 text-center text-gray-400 font-bold">
                                            No enrollments found matching your filters.
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminEnrollments;
