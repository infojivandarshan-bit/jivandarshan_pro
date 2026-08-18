import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Trash2, ShoppingCart, ArrowLeft, Loader2, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';

const Wishlist = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toggleWishlist } = useWishlist();
    const navigate = useNavigate();
    const { t } = useLanguage();

    useEffect(() => {
        fetchWishlistDetails();
    }, []);

    const fetchWishlistDetails = async () => {
        setLoading(true);
        try {
            const response = await api.get('/site/shopify/wishlist/details');
            if (response.data.success) {
                setProducts(response.data.wishlist || []);
            }
        } catch (error) {
            console.error('Failed to fetch wishlist details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (productId) => {
        const success = await toggleWishlist(productId);
        if (success) {
            setProducts(prev => prev.filter(p => p.id !== productId));
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-green-900 animate-spin mb-4" />
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">{t("wishlist.loading") || "Loading your wishlist..."}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-24 px-6 mt-10">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-gray-400 hover:text-green-900 transition-colors font-bold text-sm uppercase tracking-widest mb-4"
                        >
                            <ArrowLeft size={16} strokeWidth={3} /> {t("wishlist.back") || "Back"}
                        </button>
                        <h1 className="text-43xl md:text-5xl font-bold text-gray-900 tracking-tighter uppercase leading-none">
                            <span className="text-green-900">{t("wishlist.title") || "Wishlist"}</span>
                        </h1>
                        <p className="text-gray-500 mt-2 font-medium">
                            {products.length} {products.length === 1 ? t("wishlist.item") || 'item' : t("wishlist.items") || 'items'} {t("wishlist.saved_later") || 'saved for later'}
                        </p>
                    </div>
                    <div className="hidden md:block">
                        <div className="w-14 h-14 bg-green-900 rounded-lg flex items-center justify-center text-white shadow-2xl shadow-green-900/20">
                            <Heart size={28} className="fill-white" />
                        </div>
                    </div>
                </div>

                {products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products.map((product, idx) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-500 group"
                            >
                                <div className="relative aspect-square overflow-hidden bg-gray-100">
                                    <img
                                        src={product.image?.src || product.images?.[0]?.src || '/placeholder.jpg'}
                                        alt={product.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <button
                                        onClick={() => handleRemove(product.id)}
                                        className="absolute top-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-md hover:bg-red-500 hover:text-white rounded-2xl flex items-center justify-center transition-all shadow-lg text-gray-400"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                                <div className="p-8">
                                    <div className="mb-4">
                                        <h3 className="text-xl font-bold text-gray-900 leading-tight uppercase tracking-tight group-hover:text-green-900 transition-colors mb-2">
                                            {product.title}
                                        </h3>
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                                            {product.product_type || 'Natural Product'}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between mt-auto">
                                        <span className="text-2xl font-bold text-green-900">
                                            ₹{product.variants?.[0]?.price}
                                        </span>
                                        <Link
                                            to={`/products/${product.id}`}
                                            className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:translate-y-[-2px] transition-all"
                                        >
                                            View Product
                                        </Link>
                                    </div>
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
                        <h2 className="text-3xl font-bold text-gray-900 uppercase tracking-tighter mb-4">{t("wishlist.empty") || "Your wishlist is empty"}</h2>
                        <p className="text-gray-500 max-w-sm mx-auto mb-10 leading-relaxed">
                            {t("wishlist.discover") || "Discover our curated collection of natural products and save your favorites here."}
                        </p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-3 px-10 py-5 bg-green-900 text-white rounded-lg font-bold uppercase tracking-widest shadow-xl shadow-green-900/20 hover:bg-green-800 transition-all hover:translate-y-[-2px]"
                        >
                            {t("wishlist.start_shopping") || "Start Shopping"} <ShoppingCart size={20} strokeWidth={3} />
                        </Link>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;
