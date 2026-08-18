
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Search, MoreVertical, Plus, RefreshCcw,
  AlertCircle, ChevronLeft, ChevronRight,
  Pencil, X, Check, Loader2, DownloadCloud,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

// ─────────────────────────────────────────────
// Update Modal — tabbed EN / HI / GU
// ─────────────────────────────────────────────
const LANGS = [
  { key: 'en', label: 'English', flag: '🇬🇧' },
  { key: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { key: 'gu', label: 'Gujarati', flag: '🪔' },
];

const UpdateModal = ({ product, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('en');
  const [form, setForm] = useState({
    title_en: product.title || '',
    description_en: product.description || '',
    price: product.price || '',
    title_hi: product.title_hi || '',
    description_hi: product.description_hi || '',
    title_gu: product.title_gu || '',
    description_gu: product.description_gu || '',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        title_en: product.title || '',
        description_en: product.description || '',
        price: product.price || '',

        title_hi: product.title_hi || '',
        description_hi: product.description_hi || '',

        title_gu: product.title_gu || '',
        description_gu: product.description_gu || '',
      });
    }
  }, [product]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await api.patch(`/admin/products/${product._id}/translate`, {
        title_hi: form.title_hi,
        title_gu: form.title_gu,
        description_hi: form.description_hi,
        description_gu: form.description_gu,
      });
      setSaved(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 800);
    } catch (err) {
      console.error('Update failed:', err);
      setSaveError(err?.response?.data?.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const tabFields = {
    en: (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (English)</label>
          <input
            type="text"
            name="title_en"
            value={form.title_en}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Price (₹)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (English)</label>
          <textarea
            name="description_en"
            value={form.description_en}
            onChange={handleChange}
            rows={5}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
          />
        </div>
      </div>
    ),
    hi: (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (Hindi)</label>
          <input
            type="text"
            name="title_hi"
            value={form.title_hi}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Hindi)</label>
          <textarea
            name="description_hi"
            value={form.description_hi}
            onChange={handleChange}
            rows={5}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
          />
        </div>
      </div>
    ),
    gu: (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (Gujarati)</label>
          <input
            type="text"
            name="title_gu"
            value={form.title_gu}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Gujarati)</label>
          <textarea
            name="description_gu"
            value={form.description_gu}
            onChange={handleChange}
            rows={5}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
          />
        </div>
      </div>
    ),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col z-10"
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
              <Pencil size={16} className="text-green-700" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Update Product</h2>
              <p className="text-xs text-gray-400 truncate max-w-sm">{product.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-6 pt-4 pb-1">
          {LANGS.map((lang) => (
            <button
              key={lang.key}
              onClick={() => setActiveTab(lang.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === lang.key
                  ? 'bg-green-700 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <span>{lang.flag}</span>
              {lang.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              {tabFields[activeTab]}
            </motion.div>
          </AnimatePresence>

          {saveError && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
              <AlertCircle size={15} />
              {saveError}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/60 rounded-b-2xl">
          <p className="text-xs text-gray-400">Updates sync to your database instantly.</p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={saving || saved}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition shadow-sm ${
                saved ? 'bg-green-100 text-green-700' : 'bg-green-700 text-white hover:bg-green-800'
              }`}
            >
              {saved ? <Check size={15} /> : saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              {saved ? 'Saved!' : saving ? 'Saving...' : 'Save All'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Product Row
// ─────────────────────────────────────────────
const ProductRow = ({ product, onUpdate }) => {
  const { user } = useAuth();
  const inventory = product.inventory_quantity ?? 0;
  const price = product.price ?? '—';
  const imageSrc = product.image ?? '/placeholder-product.png';

  return (
    <motion.tr
      initial={{ opacity: 0.8, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group hover:bg-gray-50/80 transition-colors"
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0">
            <img
              src={imageSrc}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '/placeholder-product.png';
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-900 group-hover:text-green-700 transition-colors">
              {product.title}
            </span>
            <span className="text-xs text-gray-500">
              #{product.shopify_id || '—'} • {product.vendor || '—'}
            </span>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className="text-sm font-bold text-gray-900">₹{price}</span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${inventory > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm font-medium text-gray-700">{inventory} in stock</span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
            product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {product.status || 'unknown'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right">
        <div className="flex items-center justify-end gap-2">
          {hasPermission(user, 'products:update') && (
            <button
              onClick={() => onUpdate(product)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
            >
              <Pencil size={13} /> Update
            </button>
          )}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={18} className="text-gray-500" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
};

// ─────────────────────────────────────────────
// Main Page — FIXED SEARCH
// ─────────────────────────────────────────────
const ITEMS_PER_PAGE = 10;

const AdminProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState('all');

  // Pagination states from server
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal state
  const [updateProduct, setUpdateProduct] = useState(null);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: ITEMS_PER_PAGE.toString(),
      });

      // ✅ FIXED: Search is now active
      if (searchTerm.trim()) {
        params.append('q', searchTerm.trim());   // Backend expects 'q'
      }

      // Product type filter (already working)
      if (productTypeFilter !== 'all') {
        params.append('product_type', productTypeFilter);
      }

      const response = await api.get(`/admin/products/db?${params.toString()}`);
      const res = response.data;

      setProducts(res.data || []);
      setCurrentPage(res.page || page);
      setTotalPages(res.pages || 1);
      setTotalItems(res.total || res.data?.length || 0);
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Failed to load products from database.');
    } finally {
      setLoading(false);
    }
  };

  const syncFromShopify = async () => {
    setSyncing(true);
    setError(null);

    try {
      const response = await api.get('/admin/products');
      console.log('Sync response:', response.data);

      await fetchProducts(1);   // Refresh after sync

      alert('Products synced from Shopify successfully!');
    } catch (err) {
      console.error('Sync failed:', err);
      setError('Failed to sync products from Shopify. Check console.');
    } finally {
      setSyncing(false);
    }
  };

  // Load on mount + page change
  useEffect(() => {
    fetchProducts(currentPage);
  }, [currentPage]);

  // Reset page & refetch when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
    fetchProducts(1);
  }, [searchTerm, productTypeFilter]);

  const startCount = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endCount = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600 mt-1">Manage database records for {totalItems} items</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => fetchProducts(currentPage)}
            disabled={loading}
            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
            title="Refresh from DB"
          >
            <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
          </button>

          {hasPermission(user, 'products:update') && (
            <button
              onClick={syncFromShopify}
              disabled={syncing || loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
              title="Fetch latest from Shopify & update DB"
            >
              {syncing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <DownloadCloud size={18} />
              )}
              Sync Shopify
            </button>
          )}

          {/* {hasPermission(user, 'products:create') && (
            <button className="flex items-center gap-2 px-5 py-2.5 bg-green-700 text-white rounded-xl font-medium hover:bg-green-800 transition shadow-sm">
              <Plus size={18} /> Add Product
            </button>
          )} */}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/30 transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={productTypeFilter}
          onChange={(e) => setProductTypeFilter(e.target.value)}
          className="w-full sm:w-48 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm transition"
        >
          <option value="all">All Types</option>
          <option value="books">Books</option>
          <option value="others">Other Products</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            <Loader2 className="animate-spin mx-auto mb-4" size={32} />
            <p>Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <DownloadCloud className="mx-auto mb-4" size={40} />
            <p>
              No {productTypeFilter !== 'all' ? productTypeFilter : ''} products found in database
            </p>
            <button
              onClick={syncFromShopify}
              disabled={syncing}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
            >
              {syncing ? <Loader2 size={18} className="animate-spin" /> : <DownloadCloud size={18} />}
              Sync from Shopify now
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-max">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {['Product', 'Price', 'Stock', 'Status'].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <ProductRow key={product._id} product={product} onUpdate={setUpdateProduct} />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-white">
              <div className="text-sm text-slate-400 mb-4 sm:mb-0">
                Showing{' '}
                <span className="font-bold text-slate-700">
                  {startCount}–{endCount}
                </span>{' '}
                of <span className="font-bold text-slate-700">{totalItems}</span> products
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1 || loading}
                  className="p-2 text-gray-300 hover:text-gray-600 disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={loading}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all ${
                        currentPage === pageNum
                          ? 'bg-green-700 text-white shadow-sm'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages || loading}
                  className="p-2 text-gray-300 hover:text-gray-600 disabled:opacity-30 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {updateProduct && (
          <UpdateModal
            product={updateProduct}
            onClose={() => setUpdateProduct(null)}
            onSuccess={() => fetchProducts(currentPage)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProducts;









// import React, { useState, useEffect } from 'react';
// import api from '../../services/api';
// import {
//   Search, MoreVertical, Plus, RefreshCcw,
//   AlertCircle, ChevronLeft, ChevronRight,
//   Pencil, X, Check, Loader2, DownloadCloud,
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../../context/AuthContext';
// import { hasPermission } from '../../utils/permissions';

// // ─────────────────────────────────────────────
// // Update Modal — tabbed EN / HI / GU
// // ─────────────────────────────────────────────
// const LANGS = [
//   { key: 'en', label: 'English', flag: '🇬🇧' },
//   { key: 'hi', label: 'Hindi', flag: '🇮🇳' },
//   { key: 'gu', label: 'Gujarati', flag: '🪔' },
// ];

// const UpdateModal = ({ product, onClose, onSuccess }) => {
//   const [activeTab, setActiveTab] = useState('en');
//   const [form, setForm] = useState({
//     title_en: product.title || '',
//     description_en: product.description || '',
//     price: product.price || '',
//     title_hi: product.title_hi || '',
//     description_hi: product.description_hi || '',
//     title_gu: product.title_gu || '',
//     description_gu: product.description_gu || '',
//   });
//   const [saving, setSaving] = useState(false);
//   const [saveError, setSaveError] = useState(null);
//   const [saved, setSaved] = useState(false);

//   const handleChange = (e) =>
//     setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

//   const handleSubmit = async () => {
//     setSaving(true);
//     setSaveError(null);
//     try {
//       await api.patch(`/admin/products/${product._id}/translate`, {
//         title_hi: form.title_hi,
//         title_gu: form.title_gu,
//         description_hi: form.description_hi,
//         description_gu: form.description_gu,
//       });
//       setSaved(true);
//       setTimeout(() => {
//         onSuccess?.();
//         onClose();
//       }, 800);
//     } catch (err) {
//       console.error('Update failed:', err);
//       setSaveError(err?.response?.data?.message || 'Failed to save. Please try again.');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const tabFields = {
//     en: (
//       <div className="space-y-4">
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (English)</label>
//           <input
//             type="text"
//             name="title_en"
//             value={form.title_en}
//             onChange={handleChange}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
//           />
//         </div>
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Price (₹)</label>
//           <input
//             type="number"
//             name="price"
//             value={form.price}
//             onChange={handleChange}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
//           />
//         </div>
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (English)</label>
//           <textarea
//             name="description_en"
//             value={form.description_en}
//             onChange={handleChange}
//             rows={5}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
//           />
//         </div>
//       </div>
//     ),
//     hi: (
//       <div className="space-y-4">
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (Hindi)</label>
//           <input
//             type="text"
//             name="title_hi"
//             value={form.title_hi}
//             onChange={handleChange}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
//           />
//         </div>
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Hindi)</label>
//           <textarea
//             name="description_hi"
//             value={form.description_hi}
//             onChange={handleChange}
//             rows={5}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
//           />
//         </div>
//       </div>
//     ),
//     gu: (
//       <div className="space-y-4">
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title (Gujarati)</label>
//           <input
//             type="text"
//             name="title_gu"
//             value={form.title_gu}
//             onChange={handleChange}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition"
//           />
//         </div>
//         <div>
//           <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description (Gujarati)</label>
//           <textarea
//             name="description_gu"
//             value={form.description_gu}
//             onChange={handleChange}
//             rows={5}
//             className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition resize-none"
//           />
//         </div>
//       </div>
//     ),
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//       <motion.div
//         className="absolute inset-0 bg-black/40 backdrop-blur-sm"
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         onClick={onClose}
//       />
//       <motion.div
//         className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col z-10"
//         initial={{ opacity: 0, scale: 0.95, y: 16 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.95, y: 16 }}
//       >
//         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
//           <div className="flex items-center gap-3">
//             <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
//               <Pencil size={16} className="text-green-700" />
//             </div>
//             <div>
//               <h2 className="text-base font-bold text-gray-900">Update Product</h2>
//               <p className="text-xs text-gray-400 truncate max-w-sm">{product.title}</p>
//             </div>
//           </div>
//           <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
//             <X size={18} className="text-gray-500" />
//           </button>
//         </div>

//         <div className="flex items-center gap-1 px-6 pt-4 pb-1">
//           {LANGS.map((lang) => (
//             <button
//               key={lang.key}
//               onClick={() => setActiveTab(lang.key)}
//               className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
//                 activeTab === lang.key
//                   ? 'bg-green-700 text-white shadow-sm'
//                   : 'text-gray-500 hover:bg-gray-100'
//               }`}
//             >
//               <span>{lang.flag}</span>
//               {lang.label}
//             </button>
//           ))}
//         </div>

//         <div className="flex-1 overflow-y-auto px-6 py-5">
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={activeTab}
//               initial={{ opacity: 0, x: 10 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -10 }}
//               transition={{ duration: 0.15 }}
//             >
//               {tabFields[activeTab]}
//             </motion.div>
//           </AnimatePresence>

//           {saveError && (
//             <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
//               <AlertCircle size={15} />
//               {saveError}
//             </div>
//           )}
//         </div>

//         <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/60 rounded-b-2xl">
//           <p className="text-xs text-gray-400">Updates sync to your database instantly.</p>
//           <div className="flex items-center gap-3">
//             <button
//               onClick={onClose}
//               className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition"
//             >
//               Cancel
//             </button>
//             <button
//               onClick={handleSubmit}
//               disabled={saving || saved}
//               className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition shadow-sm ${
//                 saved ? 'bg-green-100 text-green-700' : 'bg-green-700 text-white hover:bg-green-800'
//               }`}
//             >
//               {saved ? <Check size={15} /> : saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
//               {saved ? 'Saved!' : saving ? 'Saving...' : 'Save All'}
//             </button>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// // ─────────────────────────────────────────────
// // Product Row
// // ─────────────────────────────────────────────
// const ProductRow = ({ product, onUpdate }) => {
//   const { user } = useAuth();
//   const inventory = product.inventory_quantity ?? 0;
//   const price = product.price ?? '—';
//   const imageSrc = product.image ?? '/placeholder-product.png';

//   return (
//     <motion.tr
//       initial={{ opacity: 0.8, y: 8 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="group hover:bg-gray-50/80 transition-colors"
//     >
//       <td className="px-6 py-4 whitespace-nowrap">
//         <div className="flex items-center gap-4">
//           <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0">
//             <img
//               src={imageSrc}
//               alt={product.title}
//               className="w-full h-full object-cover"
//               onError={(e) => {
//                 e.target.src = '/placeholder-product.png';
//               }}
//             />
//           </div>
//           <div className="flex flex-col">
//             <span className="text-sm font-bold text-gray-900 group-hover:text-green-700 transition-colors">
//               {product.title}
//             </span>
//             <span className="text-xs text-gray-500">
//               #{product.shopify_id || '—'} • {product.vendor || '—'}
//             </span>
//           </div>
//         </div>
//       </td>
//       <td className="px-6 py-4 whitespace-nowrap">
//         <span className="text-sm font-bold text-gray-900">₹{price}</span>
//       </td>
//       <td className="px-6 py-4 whitespace-nowrap">
//         <div className="flex items-center gap-2">
//           <span className={`w-2.5 h-2.5 rounded-full ${inventory > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
//           <span className="text-sm font-medium text-gray-700">{inventory} in stock</span>
//         </div>
//       </td>
//       <td className="px-6 py-4 whitespace-nowrap">
//         <span
//           className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
//             product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
//           }`}
//         >
//           {product.status || 'unknown'}
//         </span>
//       </td>
//       <td className="px-6 py-4 whitespace-nowrap text-right">
//         <div className="flex items-center justify-end gap-2">
//           {hasPermission(user, 'products:update') && (
//             <button
//               onClick={() => onUpdate(product)}
//               className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
//             >
//               <Pencil size={13} /> Update
//             </button>
//           )}
//           <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
//             <MoreVertical size={18} className="text-gray-500" />
//           </button>
//         </div>
//       </td>
//     </motion.tr>
//   );
// };

// // ─────────────────────────────────────────────
// // Main Page — FIXED SEARCH
// // ─────────────────────────────────────────────
// const ITEMS_PER_PAGE = 10;

// const AdminProducts = () => {
//   const { user } = useAuth();
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [syncing, setSyncing] = useState(false);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [productTypeFilter, setProductTypeFilter] = useState('all');

//   // Pagination states from server
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalItems, setTotalItems] = useState(0);

//   // Modal state
//   const [updateProduct, setUpdateProduct] = useState(null);

//   const fetchProducts = async (page = 1) => {
//     setLoading(true);
//     setError(null);

//     try {
//       const params = new URLSearchParams({
//         page: page.toString(),
//         limit: ITEMS_PER_PAGE.toString(),
//       });

//       // ✅ FIXED: Search is now active
//       if (searchTerm.trim()) {
//         params.append('q', searchTerm.trim());   // Backend expects 'q'
//       }

//       // Product type filter (already working)
//       if (productTypeFilter !== 'all') {
//         params.append('product_type', productTypeFilter);
//       }

//       const response = await api.get(`/admin/products/db?${params.toString()}`);
//       const res = response.data;

//       setProducts(res.data || []);
//       setCurrentPage(res.page || page);
//       setTotalPages(res.pages || 1);
//       setTotalItems(res.total || res.data?.length || 0);
//     } catch (err) {
//       console.error('Fetch error:', err);
//       setError('Failed to load products from database.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const syncFromShopify = async () => {
//     setSyncing(true);
//     setError(null);

//     try {
//       const response = await api.get('/admin/products');
//       console.log('Sync response:', response.data);

//       await fetchProducts(1);   // Refresh after sync

//       alert('Products synced from Shopify successfully!');
//     } catch (err) {
//       console.error('Sync failed:', err);
//       setError('Failed to sync products from Shopify. Check console.');
//     } finally {
//       setSyncing(false);
//     }
//   };

//   // Load on mount + page change
//   useEffect(() => {
//     fetchProducts(currentPage);
//   }, [currentPage]);

//   // Reset page & refetch when filter or search changes
//   useEffect(() => {
//     setCurrentPage(1);
//     fetchProducts(1);
//   }, [searchTerm, productTypeFilter]);

//   const startCount = (currentPage - 1) * ITEMS_PER_PAGE + 1;
//   const endCount = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

//   return (
//     <div className="space-y-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Products</h1>
//           <p className="text-gray-600 mt-1">Manage database records for {totalItems} items</p>
//         </div>
//         <div className="flex items-center gap-3 flex-wrap">
//           <button
//             onClick={() => fetchProducts(currentPage)}
//             disabled={loading}
//             className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
//             title="Refresh from DB"
//           >
//             <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
//           </button>

//           {hasPermission(user, 'products:update') && (
//             <button
//               onClick={syncFromShopify}
//               disabled={syncing || loading}
//               className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
//               title="Fetch latest from Shopify & update DB"
//             >
//               {syncing ? (
//                 <Loader2 size={18} className="animate-spin" />
//               ) : (
//                 <DownloadCloud size={18} />
//               )}
//               Sync Shopify
//             </button>
//           )}

//           {hasPermission(user, 'products:create') && (
//             <button className="flex items-center gap-2 px-5 py-2.5 bg-green-700 text-white rounded-xl font-medium hover:bg-green-800 transition shadow-sm">
//               <Plus size={18} /> Add Product
//             </button>
//           )}
//         </div>
//       </div>

//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col sm:flex-row gap-4">
//         <div className="relative flex-1">
//           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//           <input
//             type="text"
//             placeholder="Search products..."
//             className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500/30 transition"
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//         </div>
//         <select
//           value={productTypeFilter}
//           onChange={(e) => setProductTypeFilter(e.target.value)}
//           className="w-full sm:w-48 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm transition"
//         >
//           <option value="all">All Types</option>
//           <option value="books">Books</option>
//           <option value="others">Other Products</option>
//         </select>
//       </div>

//       {error && (
//         <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
//           <AlertCircle size={18} />
//           {error}
//         </div>
//       )}

//       <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
//         {loading ? (
//           <div className="p-12 text-center text-gray-500">
//             <Loader2 className="animate-spin mx-auto mb-4" size={32} />
//             <p>Loading products...</p>
//           </div>
//         ) : products.length === 0 ? (
//           <div className="p-12 text-center text-gray-500">
//             <DownloadCloud className="mx-auto mb-4" size={40} />
//             <p>
//               No {productTypeFilter !== 'all' ? productTypeFilter : ''} products found in database
//             </p>
//             <button
//               onClick={syncFromShopify}
//               disabled={syncing}
//               className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
//             >
//               {syncing ? <Loader2 size={18} className="animate-spin" /> : <DownloadCloud size={18} />}
//               Sync from Shopify now
//             </button>
//           </div>
//         ) : (
//           <>
//             <div className="overflow-x-auto">
//               <table className="w-full min-w-max">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     {['Product', 'Price', 'Stock', 'Status'].map((h) => (
//                       <th
//                         key={h}
//                         className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
//                       >
//                         {h}
//                       </th>
//                     ))}
//                     <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
//                       Actions
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {products.map((product) => (
//                     <ProductRow key={product._id} product={product} onUpdate={setUpdateProduct} />
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-white">
//               <div className="text-sm text-slate-400 mb-4 sm:mb-0">
//                 Showing{' '}
//                 <span className="font-bold text-slate-700">
//                   {startCount}–{endCount}
//                 </span>{' '}
//                 of <span className="font-bold text-slate-700">{totalItems}</span> products
//               </div>

//               <div className="flex items-center gap-2">
//                 <button
//                   onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                   disabled={currentPage === 1 || loading}
//                   className="p-2 text-gray-300 hover:text-gray-600 disabled:opacity-30 transition-colors"
//                 >
//                   <ChevronLeft size={20} />
//                 </button>

//                 {Array.from({ length: totalPages }, (_, i) => {
//                   const pageNum = i + 1;
//                   return (
//                     <button
//                       key={pageNum}
//                       onClick={() => setCurrentPage(pageNum)}
//                       disabled={loading}
//                       className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all ${
//                         currentPage === pageNum
//                           ? 'bg-green-700 text-white shadow-sm'
//                           : 'text-gray-500 hover:bg-gray-50'
//                       }`}
//                     >
//                       {pageNum}
//                     </button>
//                   );
//                 })}

//                 <button
//                   onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//                   disabled={currentPage === totalPages || loading}
//                   className="p-2 text-gray-300 hover:text-gray-600 disabled:opacity-30 transition-colors"
//                 >
//                   <ChevronRight size={20} />
//                 </button>
//               </div>
//             </div>
//           </>
//         )}
//       </div>

//       <AnimatePresence>
//         {updateProduct && (
//           <UpdateModal
//             product={updateProduct}
//             onClose={() => setUpdateProduct(null)}
//             onSuccess={() => fetchProducts(currentPage)}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default AdminProducts;