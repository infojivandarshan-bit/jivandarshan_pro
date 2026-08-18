import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Search,
    Filter,
    RefreshCcw,
    ShoppingCart,
    ShoppingBag,
    Package,
    CreditCard,
    Clock,
    ChevronRight,
    ArrowUpRight,
    Calendar,
    User,
    MoreVertical,
    CheckCircle,
    XCircle,
    Edit
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';


const AdminOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);

    const [orderStats, setOrderStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [actionLoading, setActionLoading] = useState(null);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusForm, setStatusForm] = useState({ status: '', notes: '' });

    useEffect(() => {
        fetchOrders();
        fetchOrderStats();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/orders');
            setOrders(response.data.data);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderStats = async () => {
        try {
            const response = await api.get('/admin/orders/stats');
            setOrderStats(response.data?.data || null);
        } catch (error) {
            console.error('Failed to fetch order stats:', error);
            setOrderStats(null);
        }
    };

    const handleUpdateStatus = async (orderId) => {
        if (!statusForm.status.trim()) {
            alert('Please enter a status');
            return;
        }

        setActionLoading(orderId);
        try {
            await api.put(`/admin/orders/${orderId}/status`, {
                status: statusForm.status,
                notes: statusForm.notes
            });

            // Refresh orders
            await fetchOrders();
            await fetchOrderStats();
            setShowStatusModal(false);
            setSelectedOrder(null);
            setStatusForm({ status: '', notes: '' });
        } catch (error) {
            console.error('Failed to update order status:', error);
            alert('Failed to update order status');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;

        setActionLoading(orderId);
        try {
            await api.post(`/admin/orders/${orderId}/cancel`, {
                reason: 'Cancelled by admin'
            });

            // Refresh orders
            await fetchOrders();
            await fetchOrderStats();
        } catch (error) {
            console.error('Failed to cancel order:', error);
            alert('Failed to cancel order');
        } finally {
            setActionLoading(null);
        }
    };

    const openStatusModal = (order) => {
        setSelectedOrder(order);
        setStatusForm({ status: '', notes: '' });
        setShowStatusModal(true);
    };

    const getCustomerName = (order) => {
        const noteAttrs = Array.isArray(order?.note_attributes) ? order.note_attributes : [];
        const getNote = (key) =>
            noteAttrs.find((a) => (a?.name || '').toLowerCase() === key)?.value || '';

        const noteName = getNote('customer_name');
        const noteFirst = getNote('customer_first_name');
        const noteLast = getNote('customer_last_name');
        const nameFromNotes = `${noteFirst} ${noteLast}`.trim() || (noteName || '').trim();

        const partsFrom = (address) => {
            const first = address?.first_name || '';
            const last = address?.last_name || '';
            const full = `${first} ${last}`.trim();
            return full || address?.name || '';
        };

        const fromCustomer = `${order?.customer?.first_name || ''} ${order?.customer?.last_name || ''}`.trim();
        return (
            nameFromNotes ||
            fromCustomer ||
            partsFrom(order?.shipping_address) ||
            partsFrom(order?.billing_address) ||
            getNote('customer_email') ||
            order?.email ||
            order?.contact_email ||
            (order?.customer?.id ? `Customer #${order.customer.id}` : '') ||
            'Unknown'
        );
    };

    const getInitials = (name) => {
        const tokens = (name || '').trim().split(/\s+/).filter(Boolean);
        const first = tokens[0]?.[0] || '';
        const second = tokens[1]?.[0] || '';
        const initials = `${first}${second}`.toUpperCase();
        return initials || '—';
    };

    const filteredOrders = orders.filter(o =>
        (o?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCustomerName(o).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'paid': return 'bg-green-50 text-green-700';
            case 'pending': return 'bg-yellow-50 text-yellow-700';
            case 'partially_paid': return 'bg-blue-50 text-blue-700';
            case 'refunded': return 'bg-red-50 text-red-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const getFulfillmentColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'fulfilled': return 'bg-green-50 text-green-700';
            case 'unfulfilled': return 'bg-orange-50 text-orange-700';
            case 'restocked': return 'bg-blue-50 text-blue-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    return (
        <div className="space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Orders</h1>
                    <p className="text-gray-500 font-medium">Track and manage Shopify transactions.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => {
                            fetchOrders();
                            fetchOrderStats();
                        }}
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
                            <ShoppingCart size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Total Orders</p>
                            <p className="text-2xl font-black text-gray-900">{orderStats?.totalOrders ?? '—'}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Total Revenue</p>
                            <p className="text-2xl font-black text-gray-900">₹{Number(orderStats?.totalRevenue || 0).toLocaleString('en-IN')}</p>
                            <p className="text-2xl font-black text-gray-900 hidden">
                                ₹{orders.reduce((acc, o) => acc + parseFloat(o.total_price), 0).toFixed(2)}
                            </p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                            <ShoppingBag size={24} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Products Sold</p>
                            <p className="text-2xl font-black text-gray-900">
                                {orderStats?.productsSold ?? '—'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by order ID or customer name..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Order</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Payment</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Fulfillment</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Total</th>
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
                                filteredOrders.length > 0 ? (
                                    filteredOrders.map(order => (
                                        <tr key={order.id} className="group hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className="text-sm font-black text-gray-900 group-hover:text-green-600 transition-colors">
                                                    {order.name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-gray-500">
                                                    <Calendar size={14} />
                                                    <span className="text-xs font-medium">
                                                        {new Date(order.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-gray-400 text-[10px] uppercase">
                                                        {getInitials(getCustomerName(order))}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900">
                                                            {getCustomerName(order)}
                                                        </span>
                                                        <span className="text-[10px] text-gray-400 font-medium">
                                                            {order.line_items.length} items
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(order.financial_status)}`}>
                                                    {order.financial_status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getFulfillmentColor(order.fulfillment_status || 'unfulfilled')}`}>
                                                    {order.fulfillment_status || 'unfulfilled'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className="text-sm font-bold text-gray-900">
                                                    ₹{parseFloat(order.total_price || 0).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {hasPermission(user, 'orders:update') && (
                                                        <button 
                                                            onClick={() => openStatusModal(order)}
                                                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                                                            title="Update Status"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                    )}
                                                    {!order.cancelled_at && hasPermission(user, 'orders:update') && (
                                                        <button 
                                                            onClick={() => handleCancelOrder(order.id)}
                                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                            title="Cancel Order"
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
                                        <td colSpan={7} className="px-6 py-20 text-center text-gray-400">
                                            No orders found.
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Status Update Modal */}
            {showStatusModal && selectedOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">
                            Update Order Status
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Order: {selectedOrder.name}
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                </label>
                                <input
                                    type="text"
                                    value={statusForm.status}
                                    onChange={(e) => setStatusForm(prev => ({ ...prev, status: e.target.value }))}
                                    placeholder="e.g., Processing, Shipped, Delivered"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={statusForm.notes}
                                    onChange={(e) => setStatusForm(prev => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Add any notes about this status update..."
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowStatusModal(false)}
                                className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleUpdateStatus(selectedOrder.id)}
                                disabled={actionLoading === selectedOrder.id || !statusForm.status.trim()}
                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {actionLoading === selectedOrder.id ? 'Updating...' : 'Update Status'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
