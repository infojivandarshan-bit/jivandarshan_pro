import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XCircle, Heart, Loader2, ExternalLink, ShoppingBag } from 'lucide-react';
import api from '../../services/api';

const AdminWishlistModal = ({ isOpen, onClose, customer }) => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && customer) {
            fetchWishlist();
        }
    }, [isOpen, customer]);

    const fetchWishlist = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/admin/customers/${customer._id}/wishlist`);
            setWishlist(response.data.wishlist || []);
        } catch (error) {
            console.error('Failed to fetch wishlist:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-6">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                >
                    {/* Header */}
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-600 shadow-sm border border-pink-100">
                                <Heart size={28} className="fill-pink-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">Customer Wishlist</h2>
                                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                                    Viewing items for {customer?.firstName} {customer?.lastName}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 hover:border-gray-200 transition-all"
                        >
                            <XCircle size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto custom-scrollbar flex-grow">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
                                <p className="text-gray-400 font-black uppercase tracking-widest text-xs">Fetching Wishlist...</p>
                            </div>
                        ) : wishlist.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {wishlist.map((item) => (
                                    <div key={item.id} className="group relative bg-gray-50/50 border border-gray-100 rounded-3xl p-4 flex gap-4 hover:bg-white hover:shadow-xl hover:shadow-gray-100/50 transition-all duration-300">
                                        <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-sm border border-white flex-shrink-0">
                                            <img
                                                src={item.image?.src || item.images?.[0]?.src || '/placeholder.jpg'}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        </div>
                                        <div className="flex flex-col justify-between py-1 overflow-hidden">
                                            <div>
                                                <h4 className="text-sm font-black text-gray-900 leading-tight line-clamp-2 uppercase tracking-tight">
                                                    {item.title}
                                                </h4>
                                                <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">
                                                    {item.product_type || 'General'}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-black text-green-900">
                                                    ₹{item.variants?.[0]?.price}
                                                </span>
                                                <a
                                                    href={`/products/${item.id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 bg-white text-gray-400 hover:text-indigo-600 rounded-xl border border-gray-100 hover:border-indigo-100 transition-all shadow-sm"
                                                >
                                                    <ExternalLink size={14} strokeWidth={3} />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-dashed border-gray-200 mb-4">
                                    <ShoppingBag size={40} />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Empty Wishlist</h3>
                                <p className="text-gray-400 font-medium">This customer hasn't added any items yet.</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-8 border-t border-gray-50 bg-gray-50/30 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:translate-y-[-2px] transition-all active:scale-95"
                        >
                            Close View
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AdminWishlistModal;
