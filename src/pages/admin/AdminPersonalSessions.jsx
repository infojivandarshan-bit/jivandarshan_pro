import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import {
    Search,
    Plus,
    RefreshCcw,
    ChevronDown,
    ChevronUp,
    User,
    IndianRupee,
    Globe,
    Phone,
    Video,
    Edit3,
    FileText,
    Briefcase,
    Mail,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
const API_URL = import.meta.env.VITE_API_URL;

const MotionDiv = motion.div;
const MotionTr = motion.tr;
const MotionSpan = motion.span;

const getDisplayText = (value) => {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);

    if (typeof value === 'object') {
        if (typeof value.name === 'string') return value.name;
        if (typeof value.en === 'string') return value.en;
        if (typeof value.hi === 'string') return value.hi;
        if (typeof value.gu === 'string') return value.gu;

        const firstName = value.firstName || value.first_name || '';
        const lastName = value.lastName || value.last_name || '';
        const fullName = `${firstName} ${lastName}`.trim();
        if (fullName) return fullName;
    }

    return '';
};

const normalizeSearchText = (value) => getDisplayText(value).toLowerCase();

const SessionModal = ({ isOpen, onClose, session, tutors, onSave }) => {
    const [formData, setFormData] = useState({
        tutor: '',
        title: '',
        price: '',
        description: '',
        mode: 'online',
        mobileNumber: '',
        onlineLink: '',
    });

    useEffect(() => {
        if (session) {
            setFormData({
                tutor: session.tutor?._id || session.tutor || '',
                title: getDisplayText(session.title) || '',
                price: session.price || '',
                description: getDisplayText(session.description) || '',
                mode: session.mode || 'online',
                mobileNumber: session.mobileNumber || '',
                onlineLink: session.onlineLink || '',
            });
        } else {
            setFormData({
                tutor: '',
                title: '',
                price: '',
                description: '',
                mode: 'online',
                mobileNumber: '',
                onlineLink: '',
            });
        }
    }, [session]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <MotionDiv
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
                <div className="p-8 border-b border-gray-100">
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
                        {session ? 'Edit' : 'Add'} Personal Session
                    </h2>
                </div>
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Tutor</label>
                            <select
                                value={formData.tutor}
                                onChange={(e) => setFormData({ ...formData, tutor: e.target.value })}
                                required
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            >
                                <option value="">Select Tutor</option>
                                {tutors.map(tutor => (
                                    <option key={tutor._id} value={tutor._id}>
                                        {getDisplayText(tutor.name) || 'Unknown Tutor'} ({getDisplayText(tutor.designation) || 'Instructor'})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Title</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Price (₹)</label>
                            <input
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                required
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Mode</label>
                            <select
                                value={formData.mode}
                                onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            >
                                <option value="online">Online</option>
                                <option value="in-person">In-Person</option>
                                <option value="call">Call</option>
                            </select>
                        </div>
                    </div>
                    {formData.mode !== 'online' && (
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Mobile Number</label>
                            <input
                                type="text"
                                value={formData.mobileNumber}
                                onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                    )}
                    {formData.mode === 'online' && (
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Online Link (Zoom/Meet)</label>
                            <input
                                type="url"
                                value={formData.onlineLink}
                                onChange={(e) => setFormData({ ...formData, onlineLink: e.target.value })}
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                    )}
                    <div>
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Description</label>
                        <textarea
                            rows="4"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none resize-none"
                        />
                    </div>
                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="px-6 py-3 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all">
                            Cancel
                        </button>
                        <button type="submit" className="px-8 py-3 bg-gray-900 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl">
                            {session ? 'Update' : 'Create'} Session
                        </button>
                    </div>
                </form>
            </MotionDiv>
        </div>
    );
};

const AnimatedToggle = ({ isActive, onToggle }) => {
    return (
        <button
            onClick={onToggle}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none ${isActive ? 'bg-green-500' : 'bg-gray-300'
                }`}
            aria-label={isActive ? 'Deactivate session' : 'Activate session'}
        >
            <MotionSpan
                className="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition"
                animate={{ x: isActive ? 24 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />

        </button>
    );
};

const SessionRow = ({ session, onEdit, onToggleStatus }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const isActive = session.status === 'active';
    const tutorName = getDisplayText(session.tutor?.name ?? session.tutor) || 'Unknown Tutor';
    const designation = getDisplayText(session.tutor?.designation) || '';
    const sessionTitle = getDisplayText(session.title) || 'Untitled Session';
    const sessionDescription = getDisplayText(session.description) || '';
    const modeText = typeof session.mode === 'string' ? session.mode : '';

    const getModeIcon = (mode) => {
        switch (mode) {
            case 'online': return <Video size={16} className="text-blue-600" />;
            case 'in-person': return <Globe size={16} className="text-green-600" />;
            case 'call': return <Phone size={16} className="text-purple-600" />;
            default: return null;
        }
    };

    const handleToggle = () => {
        const action = isActive ? 'deactivate' : 'restore';
        const message = isActive
            ? 'Deactivate this session? It will no longer be visible to users.'
            : 'Restore this session? It will become visible to users again.';

        if (window.confirm(message)) {
            onToggleStatus(session._id, action);
        }
    };

    return (
        <>
            <tr className={`group hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50/50' : ''}`}>
                {/* Session Info */}
                <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0 flex items-center justify-center">
                            {session.tutor?.avatar ? (
                                <img src={session.tutor.avatar} alt={tutorName} className="w-full h-full object-cover" />
                            ) : (
                                <User size={20} className="text-gray-400" />
                            )}
                        </div>
                        <div>
                            <p className="font-bold text-gray-900">{sessionTitle}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                with {tutorName}
                                {designation && ` • ${designation}`}
                            </p>
                        </div>
                    </div>
                </td>

                {/* Price */}
                <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                        <IndianRupee size={18} className="text-gray-600" />
                        <span className="font-bold text-lg text-gray-900">
                            {session.price.toLocaleString('en-IN')}
                        </span>
                    </div>
                </td>

                {/* Mode */}
                <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                        {getModeIcon(session.mode)}
                        <span className="text-sm font-medium capitalize">
                            {modeText ? modeText.replace('-', ' ') : '—'}
                        </span>
                    </div>
                </td>

                {/* Status Column - Animated Toggle */}
                <td className="px-6 py-5">
                    <div className="flex items-center justify-center">
                        <AnimatedToggle isActive={isActive} onToggle={handleToggle} />
                    </div>
                </td>

                {/* Actions Column */}
                <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all text-gray-400 hover:text-gray-900"
                        >
                            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        <button
                            onClick={() => onEdit(session)}
                            className="p-2 hover:bg-blue-50 rounded-lg border border-transparent hover:border-blue-200 transition-all text-gray-400 hover:text-blue-600"
                        >
                            <Edit3 size={18} />
                        </button>
                    </div>
                </td>
            </tr>

            {/* Expanded Row */}
            <AnimatePresence>
                {isExpanded && (
                    <MotionTr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        <td colSpan="5" className="px-6 py-6 bg-gray-50/30 border-b border-gray-100">
                            <div className="space-y-6">
                                {sessionDescription && (
                                    <div className="flex items-start gap-3">
                                        <FileText size={16} className="text-gray-400 mt-1" />
                                        <div className="flex-1">
                                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</p>
                                            <p className="text-sm text-gray-700 leading-relaxed">{sessionDescription}</p>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Tutor Details</p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="flex items-center gap-3">
                                            <Mail size={14} className="text-gray-400" />
                                            <div>
                                                <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Email</p>
                                                <p className="text-sm font-medium">{session.tutor?.email || '—'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Briefcase size={14} className="text-gray-400" />
                                            <div>
                                                <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Designation</p>
                                                <p className="text-sm font-medium">{getDisplayText(session.tutor?.designation) || '—'}</p>
                                            </div>
                                        </div>
                                        {session.mode !== 'online' && session.mobileNumber && (
                                            <div className="flex items-center gap-3">
                                                <Phone size={14} className="text-gray-400" />
                                                <div>
                                                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Contact Number</p>
                                                    <p className="text-sm font-medium">{session.mobileNumber}</p>
                                                </div>
                                            </div>
                                        )}
                                        {session.mode === 'online' && session.onlineLink && (
                                            <div className="flex items-center gap-3">
                                                <Video size={14} className="text-gray-400" />
                                                <div>
                                                    <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Meeting Link</p>
                                                    <a href={session.onlineLink} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline">
                                                        Join Session
                                                    </a>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {session.tutor?.description && (
                                        <div className="mt-5 pt-5 border-t border-gray-200">
                                            <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-2">About the Tutor</p>
                                            <p className="text-sm text-gray-600 leading-relaxed">{session.tutor.description}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </td>
                    </MotionTr>
                )}
            </AnimatePresence>
        </>
    );
};

const AdminPersonalSessions = () => {
  const { user } = useAuth();
    const [sessions, setSessions] = useState([]);
    const [tutors, setTutors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSession, setEditingSession] = useState(null);

    const API_BASE = `${API_URL}/api/v1/admin/session`;
    const TEAM_API = `${API_URL}/api/v1/admin/team`;

    const getAuthHeaders = useCallback(() => ({
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }), []);

    const fetchSessions = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}`, { headers: getAuthHeaders() });
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setSessions(data.data || data); // Adjust based on your API response
        } catch {
            console.error('Failed to load sessions');
            alert('Failed to load sessions');
        } finally {
            setLoading(false);
        }
    }, [API_BASE, getAuthHeaders]);

    const fetchTutors = useCallback(async () => {
        try {
            const res = await fetch(TEAM_API, { headers: getAuthHeaders() });
            if (res.ok) {
                const data = await res.json();
                setTutors(data.data || data);
            }
        } catch {
            console.error('Failed to load tutors');
        }
    }, [TEAM_API, getAuthHeaders]);

    useEffect(() => {
        fetchSessions();
        fetchTutors();
    }, [fetchSessions, fetchTutors]);

    const handleSave = async (formData) => {
        try {
            const method = editingSession ? 'PUT' : 'POST';
            const url = editingSession ? `${API_BASE}/${editingSession._id}` : API_BASE;

            const res = await fetch(url, {
                method,
                headers: getAuthHeaders(),
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error();

            await fetchSessions();
            setIsModalOpen(false);
            setEditingSession(null);
        } catch {
            alert('Failed to save session');
        }
    };

    const handleToggleStatus = async (id, action) => {
        try {
            const url = action === 'restore' ? `${API_BASE}/${id}/restore` : `${API_BASE}/${id}`;
            const method = action === 'restore' ? 'PATCH' : 'DELETE';

            const res = await fetch(url, { method, headers: getAuthHeaders() });
            if (!res.ok) throw new Error();

            await fetchSessions();
        } catch {
            alert('Failed to update status');
        }
    };

    const query = normalizeSearchText(searchTerm);

    const filteredSessions = sessions.filter((session) => {
        if (!query) return true;

        const titleText = normalizeSearchText(session.title);
        const tutorText = normalizeSearchText(session.tutor?.name ?? session.tutor);
        const descriptionText = normalizeSearchText(session.description);

        return (
            titleText.includes(query) ||
            tutorText.includes(query) ||
            descriptionText.includes(query)
        );
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
                        Personal Sessions
                    </h1>
                    <p className="text-gray-500 font-medium">Manage one-on-one session packages (Active & Inactive)</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchSessions}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => { setEditingSession(null); setIsModalOpen(true); }}
                        className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-100"
                    >
                        <Plus size={18} strokeWidth={3} />
                        Add Session
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by title, tutor, or description..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Session</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Price</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Mode</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(6).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-6 py-8">
                                            <div className="h-16 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredSessions.length > 0 ? (
                                filteredSessions.map(session => (
                                    <SessionRow
                                        key={session._id}
                                        session={session}
                                        onEdit={(s) => { setEditingSession(s); setIsModalOpen(true); }}
                                        onToggleStatus={handleToggleStatus}
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-gray-400 font-bold">
                                        No personal sessions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <SessionModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingSession(null); }}
                session={editingSession}
                tutors={tutors}
                onSave={handleSave}
            />
        </div>
    );
};

export default AdminPersonalSessions;
