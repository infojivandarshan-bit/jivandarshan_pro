import React, { useState, useEffect } from 'react';
import { Search, Trash2, Users, CheckCircle, Clock, AlertCircle, PhoneCall, Download } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_FILTERS = [
    { label: 'All', value: '' },
    { label: 'Partial Leads', value: 'partial' },
    { label: 'Registered', value: 'registered' },
    { label: 'Paid', value: 'paid' },
    { label: 'Failed', value: 'failed' },
];

const leadStatusConfig = {
    partial: { label: 'Partial Lead', color: 'bg-orange-100 text-orange-700' },
    registered: { label: 'Registered', color: 'bg-blue-100 text-blue-700' },
    paid: { label: 'Paid ✓', color: 'bg-green-100 text-green-700' },
    failed: { label: 'Failed', color: 'bg-red-100 text-red-600' },
};

const paymentStatusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
    paid: { label: 'Paid ✓', color: 'bg-green-100 text-green-700' },
    failed: { label: 'Failed', color: 'bg-red-100 text-red-600' },
};

const sourcePageLabel = {
    'session-course': '₹9 Live Workshop',
    'report-course': '₹49 Health Report',
    'nds-live-workshop': '₹9 Live Workshop',
    'free-nds-health-report': '₹49 Health Report',
};

const AdminSessionRegistrations = () => {
    const [data, setData] = useState([]);
    const [stats, setStats] = useState({ partialCount: 0, paidCount: 0, pendingCount: 0 });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('');

    useEffect(() => {
        fetchData();
    }, [activeFilter]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = activeFilter ? `?leadStatus=${activeFilter}` : '';
            const { data: res } = await api.get(`${API_URL}/api/v1/admin/session-registrations${params}`);
            setData(res.data || []);
            if (res.stats) setStats(res.stats);
        } catch {
            toast.error('Failed to load registrations');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this record?')) return;
        try {
            await api.delete(`${API_URL}/api/v1/admin/session-registrations/${id}`);
            toast.success('Deleted');
            fetchData();
        } catch {
            toast.error('Failed to delete');
        }
    };

    const exportCSV = () => {
        const rows = filtered.map(r => [
            r.fullName, r.phone, r.sessionTitle, r.leadStatus, r.paymentStatus,
            r.paymentAmount, new Date(r.createdAt).toLocaleString('en-IN'),
            new Date(r.lastActivity).toLocaleString('en-IN'),
        ]);
        const header = ['Name', 'Phone', 'Session', 'Lead Status', 'Payment Status', 'Amount', 'Created At', 'Last Activity'];
        const csv = [header, ...rows].map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'registrations.csv'; a.click();
    };

    const filtered = data.filter(r =>
        r.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.phone?.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Course Registrations</h1>
                    <p className="text-sm text-gray-500 mt-1">Track all leads — partial fills, paid & unpaid registrations</p>
                </div>
                <button
                    onClick={exportCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
                >
                    <Download size={16} />
                    Export CSV
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <Users size={20} className="text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{data.length}</p>
                            <p className="text-xs text-gray-500">Total Leads</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                            <Clock size={20} className="text-orange-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.partialCount}</p>
                            <p className="text-xs text-gray-500">Partial Leads</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                            <CheckCircle size={20} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.paidCount}</p>
                            <p className="text-xs text-gray-500">Paid</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                            <AlertCircle size={20} className="text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.pendingCount}</p>
                            <p className="text-xs text-gray-500">Pending Payment</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters + Search */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex gap-2 flex-wrap">
                    {STATUS_FILTERS.map(f => (
                        <button
                            key={f.value}
                            onClick={() => setActiveFilter(f.value)}
                            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                                activeFilter === f.value
                                    ? 'bg-green-600 text-white'
                                    : 'bg-white border border-gray-200 text-gray-600 hover:border-green-300'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <div className="relative ml-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search by name or phone..."
                        className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 w-full sm:w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-10 flex justify-center">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500 text-sm">No records found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Page / Course</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Lead Status</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Activity</th>
                                    <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map(reg => {
                                    const statusCfg = leadStatusConfig[reg.leadStatus] || leadStatusConfig.registered;
                                    const isPartial = reg.isPartialLead;
                                    return (
                                        <tr key={reg._id} className={`hover:bg-gray-50/50 transition-colors ${isPartial ? 'bg-orange-50/30' : ''}`}>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    {isPartial && (
                                                        <span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0" title="Partial Lead" />
                                                    )}
                                                    <span className="text-sm font-medium text-gray-900">{reg.fullName || '—'}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <a
                                                    href={`tel:${reg.phone}`}
                                                    className="flex items-center gap-1.5 text-sm text-green-700 hover:underline font-medium"
                                                >
                                                    <PhoneCall size={13} />
                                                    {reg.phone}
                                                </a>
                                            </td>
                                            {/* Page / Course column */}
                                            <td className="px-5 py-4">
                                                <div>
                                                    <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${
                                                        reg.sourcePage === 'report-course' || reg.sourcePage === 'free-nds-health-report'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                        {sourcePageLabel[reg.sourcePage] || reg.sourcePage || '—'}
                                                    </span>
                                                </div>
                                            </td>
                                            {/* Lead Status */}
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-semibold ${statusCfg.color}`}>
                                                    {statusCfg.label}
                                                </span>
                                            </td>
                                            {/* Payment Status + Amount */}
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-semibold ${
                                                    (paymentStatusConfig[reg.paymentStatus] || paymentStatusConfig.pending).color
                                                }`}>
                                                    {(paymentStatusConfig[reg.paymentStatus] || paymentStatusConfig.pending).label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="text-sm font-semibold text-gray-800">
                                                    {reg.paymentAmount > 0 ? `₹${reg.paymentAmount}` : '—'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-xs text-gray-400">
                                                    {new Date(reg.lastActivity || reg.createdAt).toLocaleString('en-IN', {
                                                        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                                    })}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end">
                                                    <button
                                                        onClick={() => handleDelete(reg._id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSessionRegistrations;
