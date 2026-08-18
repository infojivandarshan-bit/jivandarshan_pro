import React, { useState, useEffect } from 'react';
import {
    Users,
    ShoppingBag,
    TrendingUp,
    Package,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    RefreshCcw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const StatCard = ({ title, value, change, icon: Icon, isPositive, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all"
    >
        <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-green-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-green-900/10">
                <Icon size={24} />
            </div>
            {change ? (
                <div className={`flex items-center gap-1 text-sm font-black ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                    {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                    {change}
                </div>
            ) : null}
        </div>
        <p className="text-gray-500 text-sm font-bold uppercase tracking-widest">{title}</p>
        <h3 className="text-3xl font-black text-gray-900 mt-1">{value}</h3>
    </motion.div>
);

const Dashboard = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);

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

        const fromCustomer = order?.customer
            ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim()
            : '';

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

    useEffect(() => {
        fetchDashboardStats();
        fetchRecentOrders();
    }, [user]);

    const fetchDashboardStats = async () => {
        if (!user) return;

        try {
            setLoading(true);
            setError(null);

            const fetchPromises = [];
            const labels = [];

            // Fetch based on permissions
            if (hasPermission(user, 'products:view')) {
                fetchPromises.push(api.get('/admin/orders/stats'));
                labels.push('orders');
            }
            if (hasPermission(user, 'enrollments:view')) {
                fetchPromises.push(api.get('/admin/enrollments/stats'));
                labels.push('enrollments');
            }

            const results = await Promise.allSettled(fetchPromises);
            
            let ordersData = {};
            let usersData = {};

            results.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    if (labels[index] === 'orders') ordersData = result.value.data?.data || {};
                    if (labels[index] === 'enrollments') usersData = result.value.data?.data || {};
                }
            });

            // Transform API data to frontend format
            const transformedStats = [];
            
            if (hasPermission(user, 'products:view')) {
                transformedStats.push(
                    {
                        title: t("admin.dashboard.total_revenue") || "Total Revenue",
                        value: `₹${Number(ordersData.totalRevenue || 0).toLocaleString('en-IN')}`,
                        change: null,
                        icon: TrendingUp,
                        isPositive: true
                    },
                    {
                        title: t("admin.dashboard.total_orders") || "Total Orders",
                        value: (ordersData.totalOrders || 0).toString(),
                        change: null,
                        icon: Package,
                        isPositive: true
                    }
                );
            }

            if (hasPermission(user, 'enrollments:view')) {
                transformedStats.push({
                    title: t("admin.dashboard.active_users") || "Users",
                    value: (usersData.totalUsers || 0).toString(),
                    change: null,
                    icon: Users,
                    isPositive: true
                });
            }

            if (hasPermission(user, 'products:view')) {
                transformedStats.push({
                    title: t("admin.dashboard.products_sold") || "Products Sold",
                    value: (ordersData.productsSold || 0).toString(),
                    change: null,
                    icon: ShoppingBag,
                    isPositive: true
                });
            }

            setStats(transformedStats);
        } catch (err) {
            console.error('Dashboard stats fetch failed:', err);
            setError('Failed to load dashboard stats');
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const fetchRecentOrders = async () => {
        if (!user || !hasPermission(user, 'products:view')) {
            setRecentOrders([]);
            return;
        }

        try {
            const response = await api.get('/admin/orders?limit=5');
            const orders = response.data.data || [];

            // Transform Shopify orders to dashboard format
            const transformedOrders = orders.slice(0, 4).map(order => ({
                id: order.name || `#${order.id}`,
                customer: getCustomerName(order),
                product: order.line_items?.[0]?.title || order.line_items?.[0]?.name || 'Unknown Product',
                status: order.fulfillment_status || order.financial_status || 'Pending',
                amount: `₹${(order.total_price || 0).toLocaleString('en-IN')}`
            }));

            setRecentOrders(transformedOrders);
        } catch (err) {
            console.error('Recent orders fetch failed:', err);
        }
    };

    return (
        <div className="space-y-10">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">{t("admin.dashboard.overview")}</h1>
                    <p className="text-gray-500 font-medium">{t("admin.dashboard.welcome")}</p>
                </div>
                <button
                    onClick={fetchDashboardStats}
                    className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    disabled={loading}
                >
                    <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {(stats.length > 0 ? stats : [
                    { title: t("admin.dashboard.total_revenue") || "Total Revenue", value: "—", change: null, icon: TrendingUp, isPositive: true },
                    { title: t("admin.dashboard.total_orders") || "Total Orders", value: "—", change: null, icon: Package, isPositive: true },
                    { title: t("admin.dashboard.active_users") || "Users", value: "—", change: null, icon: Users, isPositive: true },
                    { title: t("admin.dashboard.products_sold") || "Products Sold", value: "—", change: null, icon: ShoppingBag, isPositive: true },
                ]).map((stat, idx) => (
                    <StatCard key={idx} {...stat} delay={idx * 0.1} />
                ))}
            </div>

            {/* Main Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Orders Table */}
                {hasPermission(user, 'products:view') && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-2 bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden"
                    >
                        <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">{t("admin.dashboard.recent_orders")}</h2>
                            <button
                                type="button"
                                onClick={() => navigate('/admin/orders')}
                                className="text-green-900 font-bold hover:underline"
                            >
                                {t("admin.dashboard.view_all")}
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50 text-gray-500 text-[10px] font-black uppercase tracking-widest border-b border-gray-50">
                                        <th className="px-8 py-4">Order ID</th>
                                        <th className="px-8 py-4">Customer</th>
                                        <th className="px-8 py-4">Product</th>
                                        <th className="px-8 py-4">Amount</th>
                                        <th className="px-8 py-4 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((order, idx) => (
                                        <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-8 py-5 text-sm font-bold text-gray-600 group-hover:text-green-900">{order.id}</td>
                                            <td className="px-8 py-5 text-sm font-bold text-gray-900">{order.customer}</td>
                                            <td className="px-8 py-5 text-sm font-medium text-gray-500">{order.product}</td>
                                            <td className="px-8 py-5 text-sm font-black text-green-900">{order.amount}</td>
                                            <td className="px-8 py-5 text-center">
                                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'fulfilled' || order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                                        order.status === 'in_progress' || order.status === 'Processing' ? 'bg-orange-100 text-orange-700' :
                                                            order.status === 'shipped' || order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                                                                'bg-gray-100 text-gray-500'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {recentOrders.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-8 py-10 text-center text-sm font-bold text-gray-400">
                                                No recent orders.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Recent Activity / Timeline */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-[3rem] border border-gray-100 shadow-sm p-8"
                >
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-8">System Activity</h2>
                    <div className="space-y-8">
                        {[1, 2, 3, 4].map((_, idx) => (
                            <div key={idx} className="flex gap-4 group">
                                <div className="relative">
                                    <div className="w-8 h-8 bg-green-50 text-green-900 rounded-full flex items-center justify-center relative z-10 group-hover:bg-green-900 group-hover:text-white transition-colors">
                                        <Clock size={16} />
                                    </div>
                                    {idx !== 3 && <div className="absolute top-8 left-4 w-px h-[calc(100%+2rem)] bg-gray-100 -translate-x-1/2" />}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Inventory Update</p>
                                    <p className="text-xs text-gray-500">24 items added to stock</p>
                                    <p className="text-[10px] text-gray-400 font-bold mt-1">2 HOURS AGO</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-10 py-4 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">
                        Check Full Log
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
