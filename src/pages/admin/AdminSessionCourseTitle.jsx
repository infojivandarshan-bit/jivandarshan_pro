import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Save, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const PAGES = [
    {
        slug: 'session-course',
        label: '₹9 Live Workshop',
        description: 'nds-live-workshop page par show hoga',
        icon: '🎯',
        color: 'blue',
        defaultTitle: '2 घंटे का LIVE Detox Workshop',
        defaultStart: '7:00 PM',
        defaultEnd: '9:00 PM',
        defaultPrice: 9,
    },
    {
        slug: 'report-course',
        label: '₹49 NDS Health Report Course',
        description: 'free-nds-health-report page par show hoga',
        icon: '📋',
        color: 'green',
        defaultTitle: 'NDS Natural Health Report Course',
        defaultStart: '7:00 PM',
        defaultEnd: '7:45 PM',
        defaultPrice: 49,
    },
];

const emptyForm = { title: '', date: '', startTime: '', endTime: '', price: '' };

const PageForm = ({ page }) => {
    const [form, setForm] = useState({ ...emptyForm });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await api.get(`${API_URL}/api/v1/admin/session-course-title/page?page=${page.slug}`);
                if (data?.success && data?.data) {
                    const d = data.data;
                    setForm({
                        title: d.title || page.defaultTitle,
                        date: d.date ? new Date(d.date).toISOString().split('T')[0] : '',
                        startTime: d.startTime || page.defaultStart,
                        endTime: d.endTime || page.defaultEnd,
                        price: d.price !== undefined && d.price !== 0 ? d.price : page.defaultPrice,
                    });
                } else {
                    setForm({
                        title: page.defaultTitle,
                        date: '',
                        startTime: page.defaultStart,
                        endTime: page.defaultEnd,
                        price: page.defaultPrice,
                    });
                }
            } catch (_) {
                // API error — pre-fill with defaults
                setForm({
                    title: page.defaultTitle,
                    date: '',
                    startTime: page.defaultStart,
                    endTime: page.defaultEnd,
                    price: page.defaultPrice,
                });
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [page.slug]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.date || !form.startTime || !form.endTime) {
            toast.error('Sabhi fields bharna zaroori hai');
            return;
        }
        setSaving(true);
        try {
            await api.put(`${API_URL}/api/v1/admin/session-course-title/${page.slug}`, {
                ...form,
                pageSlug: page.slug,
            });
            toast.success(`${page.label} — Settings saved!`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    // Live preview label
    const previewDate = form.date
        ? new Date(form.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
        : '[Date]';
    const previewLabel = `${previewDate}, ${form.startTime || '[Start]'} to ${form.endTime || '[End]'}`;

    const borderColor = page.color === 'blue' ? 'border-blue-200' : 'border-green-200';
    const badgeBg = page.color === 'blue' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700';
    const btnBg = page.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700';
    const ringColor = page.color === 'blue' ? 'focus:ring-blue-500/20' : 'focus:ring-green-500/20';

    if (loading) {
        return (
            <div className="flex items-center justify-center h-48">
                <div className={`w-8 h-8 border-4 border-t-transparent rounded-full animate-spin ${page.color === 'blue' ? 'border-blue-500' : 'border-green-500'}`} />
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className={`bg-white rounded-2xl border-2 ${borderColor} shadow-sm p-6 space-y-4`}>
            {/* Header */}
            <div className="flex items-start gap-3">
                <span className="text-2xl">{page.icon}</span>
                <div>
                    <span className={`inline-flex px-2 py-0.5 rounded-lg text-xs font-semibold ${badgeBg}`}>{page.label}</span>
                    <p className="text-xs text-gray-400 mt-0.5">{page.description}</p>
                </div>
            </div>

            {/* Title */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workshop/Course Title <span className="text-red-500">*</span></label>
                <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder={page.defaultTitle}
                    className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${ringColor}`}
                />
            </div>

            {/* Date */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    <Calendar size={14} /> Date <span className="text-red-500">*</span>
                </label>
                <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${ringColor}`}
                />
            </div>

            {/* Time */}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                        <Clock size={14} /> Start Time <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="startTime"
                        value={form.startTime}
                        onChange={handleChange}
                        placeholder={page.defaultStart}
                        className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${ringColor}`}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time <span className="text-red-500">*</span></label>
                    <input
                        type="text"
                        name="endTime"
                        value={form.endTime}
                        onChange={handleChange}
                        placeholder={page.defaultEnd}
                        className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${ringColor}`}
                    />
                </div>
            </div>

            {/* Price */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    💰 Registration Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">₹</span>
                    <input
                        type="number"
                        name="price"
                        value={form.price}
                        onChange={handleChange}
                        placeholder={page.defaultPrice}
                        min="0"
                        className={`w-full pl-7 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${ringColor}`}
                    />
                </div>
                <p className="text-xs text-gray-400 mt-1">Default: ₹{page.defaultPrice} — Enter 0 for free</p>
            </div>

            {/* Preview */}
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-xs font-semibold text-amber-800 mb-1">Live Preview on page:</p>
                <p className="text-sm font-bold text-amber-900 uppercase tracking-wide">
                    📅 LIVE Session: {previewLabel}
                </p>
                <p className="text-sm font-semibold text-green-700 mt-1">
                    💰 Price: ₹{form.price || page.defaultPrice}
                </p>
            </div>


            {/* Save Button */}
            <button
                type="submit"
                disabled={saving}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 ${btnBg} text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60`}
            >
                {saving
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Save size={16} />
                }
                {saving ? 'Saving...' : 'Save Settings'}
            </button>
        </form>
    );
};

const AdminSessionCourseTitle = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Workshop / Course Date & Time</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Dono pages ke liye alag-alag date, time aur title set karein. Ye live page par automatically update ho jayega.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {PAGES.map(page => (
                    <PageForm key={page.slug} page={page} />
                ))}
            </div>
        </div>
    );
};

export default AdminSessionCourseTitle;
