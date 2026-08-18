import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Package, X, BookOpen, CheckCircle, Plus } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const AdminComboForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditing);
    const [allEbooks, setAllEbooks] = useState([]);
    const [selectedEbooks, setSelectedEbooks] = useState([]);
    const [activeLang, setActiveLang] = useState('en');

    const languages = [
        { code: 'en', label: 'English' },
        { code: 'hi', label: 'Hindi' },
        { code: 'gu', label: 'Gujarati' }
    ];

    const [formData, setFormData] = useState({
        title: { en: '', hi: '', gu: '' },
        description: { en: '', hi: '', gu: '' },
        price: '',
        discountedPrice: '',
        thumbnail: '',
        status: 'active',
    });

    useEffect(() => {
        fetchAllEbooks();
        if (isEditing) {
            fetchCombo();
        }
    }, [id]);

    const fetchAllEbooks = async () => {
        try {
            const { data } = await api.get(`${API_URL}/api/v1/admin/ebooks`);
            setAllEbooks(data.data || []);
        } catch (error) {
            toast.error('Failed to load E-Books');
        }
    };

    const fetchCombo = async () => {
        try {
            const { data } = await api.get(`${API_URL}/api/v1/admin/combos/${id}`);
            const combo = data.data;
            setFormData({
                title: combo.title || { en: '', hi: '', gu: '' },
                description: combo.description || { en: '', hi: '', gu: '' },
                price: combo.price || '',
                discountedPrice: combo.discountedPrice || '',
                thumbnail: combo.thumbnail || '',
                status: combo.status || 'active',
            });
            // Set selected ebook IDs
            const selectedIds = (combo.items || []).map(item => item._id || item);
            setSelectedEbooks(selectedIds);
        } catch (error) {
            toast.error('Failed to load Combo');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLocalizedChange = (field, lang, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: { ...prev[field], [lang]: value }
        }));
    };

    const toggleEbook = (ebookId) => {
        setSelectedEbooks(prev =>
            prev.includes(ebookId)
                ? prev.filter(id => id !== ebookId)
                : [...prev, ebookId]
        );
    };

    // Auto-calculate total original price from selected ebooks
    const totalOriginalPrice = allEbooks
        .filter(b => selectedEbooks.includes(b._id))
        .reduce((sum, b) => sum + (Number(b.price) || 0), 0);

    const savings = formData.price > 0
        ? Math.round(((formData.price - formData.discountedPrice) / formData.price) * 100)
        : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedEbooks.length < 2) {
            toast.error('Please select at least 2 E-Books for a combo.');
            return;
        }
        if (!formData.title.en) {
            toast.error('Please enter a title in English.');
            return;
        }
        if (!formData.discountedPrice) {
            toast.error('Please enter the combo price.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                price: formData.price || totalOriginalPrice,
                items: selectedEbooks,
            };

            if (isEditing) {
                await api.put(`${API_URL}/api/v1/admin/combos/${id}`, payload);
                toast.success('Combo Offer updated successfully!');
            } else {
                await api.post(`${API_URL}/api/v1/admin/combos`, payload);
                toast.success('Combo Offer created successfully!');
            }
            navigate('/admin/combos');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save Combo Offer');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link to="/admin/combos" className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {isEditing ? 'Edit Combo Offer' : 'Create Combo Offer'}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Bundle multiple E-Books for a special price</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT: Main Info */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Title & Description */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Package size={18} className="text-green-600" />
                            Combo Details
                        </h2>

                        {/* Language Tabs */}
                        <div className="flex gap-2 border-b border-gray-100 pb-2">
                            {languages.map(lang => (
                                <button
                                    key={lang.code}
                                    type="button"
                                    onClick={() => setActiveLang(lang.code)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                        activeLang === lang.code
                                            ? 'bg-green-100 text-green-700'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {lang.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title ({languages.find(l => l.code === activeLang)?.label})
                                    {activeLang === 'en' && <span className="text-red-500 ml-1">*</span>}
                                </label>
                                <input
                                    type="text"
                                    value={formData.title[activeLang] || ''}
                                    onChange={(e) => handleLocalizedChange('title', activeLang, e.target.value)}
                                    placeholder={`Combo title in ${languages.find(l => l.code === activeLang)?.label}`}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description ({languages.find(l => l.code === activeLang)?.label})
                                </label>
                                <textarea
                                    rows={3}
                                    value={formData.description[activeLang] || ''}
                                    onChange={(e) => handleLocalizedChange('description', activeLang, e.target.value)}
                                    placeholder="Describe what's included in this combo..."
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* E-Book Selector */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                <BookOpen size={18} className="text-green-600" />
                                Select E-Books for this Combo
                            </h2>
                            <span className="text-sm text-gray-500">
                                {selectedEbooks.length} selected
                            </span>
                        </div>

                        {/* Dropdown to add books */}
                        {allEbooks.length === 0 ? (
                            <p className="text-sm text-gray-400 py-4 text-center">
                                No E-Books found. <Link to="/admin/ebooks/create" className="text-green-600 underline">Create one first.</Link>
                            </p>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Add an E-Book</label>
                                <select
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val && !selectedEbooks.includes(val)) {
                                            setSelectedEbooks(prev => [...prev, val]);
                                        }
                                        e.target.value = '';
                                    }}
                                    defaultValue=""
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 bg-white"
                                >
                                    <option value="" disabled>-- Select an E-Book to add --</option>
                                    {allEbooks
                                        .filter(b => !selectedEbooks.includes(b._id))
                                        .map(ebook => (
                                            <option key={ebook._id} value={ebook._id}>
                                                {ebook.title?.en || 'Untitled'} — ₹{ebook.price || 0}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>
                        )}

                        {/* Selected books list */}
                        {selectedEbooks.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Selected Books</p>
                                {selectedEbooks.map(ebookId => {
                                    const book = allEbooks.find(b => b._id === ebookId);
                                    if (!book) return null;
                                    return (
                                        <div
                                            key={ebookId}
                                            className="flex items-center justify-between gap-3 px-4 py-3 bg-green-50 border border-green-100 rounded-xl"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center flex-shrink-0">
                                                    <BookOpen size={14} className="text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-green-900">{book.title?.en || 'Untitled'}</p>
                                                    <p className="text-xs text-green-600">₹{book.price || 0}</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedEbooks(prev => prev.filter(id => id !== ebookId))}
                                                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Remove"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {selectedEbooks.length > 0 && (
                            <div className="p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                                Combined original value: <strong>₹{totalOriginalPrice}</strong>
                            </div>
                        )}
                    </div>

                </div>

                {/* RIGHT: Pricing & Settings */}
                <div className="space-y-6">

                    {/* Pricing Card */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                        <h2 className="font-semibold text-gray-800">Pricing</h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Original Total Price (₹)
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price || totalOriginalPrice}
                                onChange={handleChange}
                                min="0"
                                placeholder={`Auto: ₹${totalOriginalPrice}`}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                            />
                            <p className="text-xs text-gray-400 mt-1">Auto-calculated from selected books. You can override.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Combo Price (₹) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="discountedPrice"
                                value={formData.discountedPrice}
                                onChange={handleChange}
                                min="0"
                                required
                                placeholder="e.g. 299"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                            />
                        </div>

                        {savings > 0 && (
                            <div className="p-3 bg-orange-50 rounded-xl text-center">
                                <p className="text-orange-700 font-semibold text-sm">🎉 Customers save {savings}%!</p>
                            </div>
                        )}
                    </div>

                    {/* Thumbnail */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                        <h2 className="font-semibold text-gray-800">Thumbnail URL</h2>
                        <input
                            type="text"
                            name="thumbnail"
                            value={formData.thumbnail}
                            onChange={handleChange}
                            placeholder="/uploads/temp/your-image.jpg"
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                        />
                        {formData.thumbnail && (
                            <img
                                src={`${API_URL}${formData.thumbnail}`}
                                alt="Combo thumbnail preview"
                                className="w-full h-32 object-cover rounded-xl border border-gray-100 mt-2"
                            />
                        )}
                    </div>

                    {/* Status */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
                        <h2 className="font-semibold text-gray-800">Status</h2>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                        >
                            <option value="active">Active (Visible to customers)</option>
                            <option value="inactive">Inactive (Hidden)</option>
                        </select>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}
                        {isEditing ? 'Update Combo' : 'Create Combo'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminComboForm;
