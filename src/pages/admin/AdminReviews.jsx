import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import api from '../../services/api';
import {
    Search,
    Star,
    CheckCircle2,
    XCircle,
    Package,
    Clock,
    RefreshCcw,
} from 'lucide-react';

const AdminReviews = () => {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [productsMap, setProductsMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const reviewsRes = await api.get('/admin/reviews');
                const fetchedReviews = reviewsRes.data.data || [];
                setReviews(fetchedReviews);

                const productsRes = await api.get('/site/products');
                const productsArray = productsRes.data?.data?.products
                    || productsRes.data?.products
                    || productsRes.data?.data
                    || [];

                const map = {};
                productsArray.forEach(p => {
                    const productId = String(p.id);
                    map[productId] = {
                        name: p.title?.trim() || 'Untitled Product',
                        image: p.image?.src || p.images?.[0]?.src,
                        type: p.product_type || 'Product'
                    };
                });
                setProductsMap(map);
            } catch (error) {
                console.error('Failed to fetch data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await api.patch(`/admin/reviews/${id}/status`, { status: newStatus });
            setReviews(reviews.map(r => r._id === id ? { ...r, status: newStatus } : r));
        } catch (error) {
            console.error('Failed to update review status:', error);
        }
    };

    const filteredReviews = reviews.filter(r => {
        const searchLower = searchTerm.toLowerCase();
        const productIdStr = String(r.productId || '');
        const productInfo = productsMap[productIdStr];
        const productName = productInfo?.name || '';
        const matchesSearch =
            (r.customerName || '').toLowerCase().includes(searchLower) ||
            (r.comment || '').toLowerCase().includes(searchLower) ||
            productName.toLowerCase().includes(searchLower) ||
            productIdStr.toLowerCase().includes(searchLower);
        const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyles = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-50 text-green-700 border-green-100';
            case 'blocked': return 'bg-red-50 text-red-700 border-red-100';
            case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
            default: return 'bg-gray-50 text-gray-700 border-gray-100';
        }
    };

    return (
        <div className="space-y-8 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Reviews</h1>
                    <p className="text-gray-500 font-medium">Moderate and manage product/course feedback.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => window.location.reload()}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm ml-2">
                        {['all', 'pending', 'approved', 'blocked'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${statusFilter === status ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by customer, comment, product name or ID..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Review Content</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Rating</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Product / Type</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-6 py-8">
                                            <div className="h-12 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredReviews.length > 0 ? (
                                filteredReviews.map(review => {
                                    const productIdStr = String(review.productId || '');
                                    const productInfo = productsMap[productIdStr];
                                    return (
                                        <tr key={review._id} className="group hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-5 max-w-md">
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-bold text-gray-900">{review.customerName || 'Anonymous'}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                                            <Clock size={10} /> {new Date(review.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 line-clamp-2 italic">"{review.comment || 'No comment'}"</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={14} className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'} />
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    {productInfo?.image ? (
                                                        <div className="relative overflow-hidden rounded-lg border border-gray-100 shadow-sm group-hover:shadow-md transition-shadow">
                                                            <img src={productInfo.image} alt={productInfo.name} className="w-12 h-12 object-cover transition-transform duration-300 group-hover:scale-110" />
                                                        </div>
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                                                            <Package size={20} className="text-gray-400" />
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900 line-clamp-2 leading-tight">
                                                            {productInfo?.name || `Product #${productIdStr.slice(-6)}`}
                                                        </span>
                                                        <div className="flex items-center gap-2 mt-1 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                                            <span>{review.type || productInfo?.type || 'Unknown'}</span>
                                                            {review.productId && (
                                                                <>
                                                                    <span>•</span>
                                                                    <span>#{productIdStr.slice(-6)}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${getStatusStyles(review.status)}`}>
                                                    {review.status === 'approved' && <CheckCircle2 size={10} />}
                                                    {review.status === 'blocked' && <XCircle size={10} />}
                                                    {review.status || 'pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {review.status !== 'approved' && hasPermission(user, 'reviews:update') && (
                                                        <button
                                                            onClick={() => handleStatusChange(review._id, 'approved')}
                                                            title="Approve"
                                                            className="p-2 bg-white text-green-600 border border-gray-100 rounded-xl hover:bg-green-600 hover:text-white transition-all shadow-sm"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                    )}
                                                    {review.status !== 'blocked' && hasPermission(user, 'reviews:update') && (
                                                        <button
                                                            onClick={() => handleStatusChange(review._id, 'blocked')}
                                                            title="Block"
                                                            className="p-2 bg-white text-red-600 border border-gray-100 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-gray-400 font-bold">
                                        No reviews found matching your criteria.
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

export default AdminReviews;