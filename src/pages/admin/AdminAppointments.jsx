import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import api from '../../services/api';
import {
    Search,
    RefreshCcw,
    Calendar,
    Clock,
    User as UserIcon,
    CheckCircle2,
    Trash2,
    AlertCircle,
    Mail,
    Phone,
    UserCheck,
    XCircle,
    ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const AdminAppointments = () => {
  const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/bookings');
            setBookings(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch bookings');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.put(`/admin/bookings/${id}`, { status });
            toast.success(`Status updated to ${status}`);
            fetchBookings();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this booking? The slot will be released.')) return;
        try {
            await api.delete(`/admin/bookings/${id}`);
            toast.success('Booking deleted and slot released');
            fetchBookings();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    const filteredBookings = bookings.filter(b => {
        const customerName = b.user
            ? `${b.user.firstName} ${b.user.lastName}`
            : `${b.guestInfo?.firstName} ${b.guestInfo?.lastName}`;
        const email = b.user ? b.user.email : b.guestInfo?.email;

        const matchesSearch =
            b.session?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || b.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'confirmed': return 'bg-green-50 text-green-700 border-green-100';
            case 'completed': return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'cancelled': return 'bg-red-50 text-red-700 border-red-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    return (
        <div className="space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Appointments</h1>
                    <p className="text-gray-500 font-medium">Manage and track session bookings from customers.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchBookings}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Content Table */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by session, customer name or email..."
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
                        <option value="confirmed">Confirmed</option>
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
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Appointment</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Schedule</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-6 py-8">
                                            <div className="h-8 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                filteredBookings.length > 0 ? (
                                    filteredBookings.map(booking => (
                                        <tr key={booking._id} className="group hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-gray-900 group-hover:text-green-600 transition-colors line-clamp-1">
                                                        {booking.session?.title}
                                                    </span>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                            {booking.session?.mode}
                                                        </span>
                                                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                                                            ₹{booking.session?.price}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-gray-400 text-[10px] uppercase">
                                                        <UserIcon size={14} />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900 leading-tight">
                                                            {booking.user
                                                                ? `${booking.user.firstName} ${booking.user.lastName}`
                                                                : `${booking.guestInfo?.firstName} ${booking.guestInfo?.lastName}`}
                                                            {!booking.user && (
                                                                <span className="ml-2 text-[9px] bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Guest</span>
                                                            )}
                                                        </span>
                                                        <span className="text-[11px] text-gray-400 font-medium">
                                                            {booking.user ? booking.user.email : booking.guestInfo?.email}
                                                        </span>
                                                        <span className="text-[10px] text-gray-400 font-bold">
                                                            {booking.user ? booking.user.phone : booking.guestInfo?.phone}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                                                        <Calendar size={14} className="text-green-700" />
                                                        {format(new Date(booking.slot?.date), 'MMM dd, yyyy')}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
                                                        <Clock size={12} />
                                                        {booking.slot?.startTime} - {booking.slot?.endTime}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getStatusColor(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {booking.status === 'confirmed' && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(booking._id, 'completed')}
                                                            title="Mark Completed"
                                                            className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all border border-blue-100"
                                                        >
                                                            <UserCheck size={16} />
                                                        </button>
                                                    )}
                                                    {booking.status !== 'cancelled' && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(booking._id, 'cancelled')}
                                                            title="Cancel Appointment"
                                                            className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all border border-red-100"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(booking._id)}
                                                        title="Delete Record"
                                                        className="p-2 bg-gray-50 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-all border border-gray-100 hover:border-red-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-20 text-center text-gray-400 font-bold">
                                            No appointments found.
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

export default AdminAppointments;
