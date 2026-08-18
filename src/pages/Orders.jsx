import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, ChevronRight, Package, Calendar, Clock, ArrowLeft, Loader2, ExternalLink } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await api.get('/site/shopify/orders');
            if (response.data.success) {
                setOrders(response.data.orders || []);
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-green-900 animate-spin mb-4" />
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">{t("orders.loading")}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-24 px-6 mt-10">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-gray-400 hover:text-green-900 transition-colors font-bold text-sm uppercase tracking-widest mb-4"
                        >
                            <ArrowLeft size={16} strokeWidth={3} /> {t("orders.back")}
                        </button>
                        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tighter uppercase leading-none">
                            <span className="text-green-900">{t("orders.title")}</span>
                        </h1>
                        <p className="text-gray-500 mt-2 font-medium">
                            {orders.length} {orders.length === 1 ? t("orders.singular") : t("orders.plural")} {t("orders.placed_so_far")}
                        </p>
                    </div>
                    <div className="hidden md:block">
                        <div className="w-14 h-14 bg-green-900 rounded-lg flex items-center justify-center text-white shadow-2xl shadow-green-900/20">
                            <ShoppingBag size={28} />
                        </div>
                    </div>
                </div>

                {orders.length > 0 ? (
                    <div className="space-y-6">
                        {orders.map((order, idx) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white rounded-[2.5rem] border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden group"
                            >
                                <div className="p-8">
                                    <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-green-50 group-hover:text-green-900 transition-colors">
                                                <Package size={24} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Order ID</p>
                                                <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tighter">#{order.order_number}</h3>
                                            </div>
                                        </div>

                                        <div className="flex gap-8">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                                                    <Calendar size={12} /> Date
                                                </p>
                                                <p className="text-sm font-bold text-gray-900">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                                                    <Clock size={12} /> Status
                                                </p>
                                                <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${order.fulfillment_status === 'fulfilled'
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-orange-50 text-orange-700'
                                                    }`}>
                                                    {order.fulfillment_status || 'Processing'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Total Amount</p>
                                            <p className="text-2xl font-bold text-green-900">₹{order.total_price}</p>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-50 pt-8">
                                        <div className="space-y-4">
                                            {order.line_items.map((item, iIdx) => (
                                                <div key={iIdx} className="flex items-center justify-between group/item">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-xs font-bold text-gray-400">
                                                            {iIdx + 1}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-gray-900 group-hover/item:text-green-900 transition-colors leading-tight">
                                                                {item.title}
                                                            </p>
                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                                                Qty: {item.quantity} × ₹{item.price}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-bold text-gray-900">₹{item.price * item.quantity}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {order.order_status_url && (
                                        <div className="mt-8 pt-6 border-t border-gray-50 flex justify-end">
                                            <a
                                                href={order.order_status_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors p-2 rounded-xl hover:bg-indigo-50"
                                            >
                                                Track on Shopify <ExternalLink size={14} />
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[3rem] p-16 text-center border border-gray-100 shadow-xl"
                    >
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-dashed border-gray-200 mx-auto mb-8">
                            <ShoppingBag size={48} />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 uppercase tracking-tighter mb-4">No orders yet</h2>
                        <p className="text-gray-500 max-w-sm mx-auto mb-10 leading-relaxed">
                            Looks like you haven't placed any orders with us yet. Explore our products and start your journey!
                        </p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-3 px-10 py-5 bg-green-900 text-white rounded-lg font-bold uppercase tracking-widest shadow-xl shadow-green-900/20 hover:bg-green-800 transition-all hover:translate-y-[-2px]"
                        >
                            Browse Products <ChevronRight size={20} strokeWidth={3} />
                        </Link>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Orders;
