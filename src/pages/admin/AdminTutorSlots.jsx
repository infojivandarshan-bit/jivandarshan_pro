import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import {
    Search,
    Plus,
    RefreshCcw,
    ChevronDown,
    ChevronUp,
    Calendar,
    Clock,
    User,
    CheckCircle,
    XCircle,
    IndianRupee,
    Users,
    User as UserSingle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
const API_URL = import.meta.env.VITE_API_URL;

const MotionSpan = motion.span;
const MotionDiv = motion.div;
const MotionTr = motion.tr;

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

// Animated Toggle Switch
const AnimatedToggle = ({ isActive, onToggle, disabled }) => {
    return (
        <button
            onClick={onToggle}
            disabled={disabled}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none ${disabled
                ? 'bg-gray-200 cursor-not-allowed'
                : isActive
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
            aria-label={isActive ? 'Deactivate slot (soft delete)' : 'Restore inactive slot'}
        >
            <MotionSpan
                className="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg"
                animate={{ x: isActive ? 24 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
        </button>
    );
};

// Bulk Modal - Now with Session Type selection at creation
const BulkSlotModal = ({ isOpen, onClose, sessions, onSave }) => {
    const [formData, setFormData] = useState({
        session: '',
        startDate: '',
        endDate: '',
        timeSlots: ['10:00-11:00', '14:00-15:00'],
        sessionType: 'group'  // 'group' or 'oneOnOne'
    });

    const addTimeSlot = () => {
        setFormData({ ...formData, timeSlots: [...formData.timeSlots, ''] });
    };

    const updateTimeSlot = (index, value) => {
        const updated = [...formData.timeSlots];
        updated[index] = value;
        setFormData({ ...formData, timeSlots: updated });
    };

    const removeTimeSlot = (index) => {
        setFormData({ ...formData, timeSlots: formData.timeSlots.filter((_, i) => i !== index) });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const { session, startDate, endDate, timeSlots, sessionType } = formData;

        if (!session || !startDate || !endDate || timeSlots.some(t => !t.trim())) {
            alert('Please fill all fields correctly.');
            return;
        }

        const slots = [];
        const start = new Date(startDate);
        const end = new Date(endDate);

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            timeSlots.forEach(time => {
                const trimmed = time.trim();
                if (trimmed.includes('-')) {
                    const [startTime, endTime] = trimmed.split('-').map(t => t.trim());
                    if (startTime && endTime) {
                        const selectedSession = sessions.find(s => s._id === session);
                        slots.push({
                            session,
                            tutor: selectedSession?.tutor?._id || null,
                            date: dateStr,
                            startTime,
                            endTime,
                            activeStatus: 'active',
                            isOneOnOne: sessionType === 'oneOnOne'  // Set based on selection
                        });
                    }
                }
            });
        }

        if (slots.length === 0) {
            alert('No valid slots generated. Check your date range and time formats.');
            return;
        }

        onSave(slots);
        setFormData({
            session: '',
            startDate: '',
            endDate: '',
            timeSlots: ['10:00-11:00', '14:00-15:00'],
            sessionType: 'group'
        });
    };

    if (!isOpen) return null;

    const sessionOptions = Array.isArray(sessions) ? sessions : [];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <MotionDiv
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            >
                <div className="p-8 border-b border-gray-100">
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
                        Bulk Create Availability Slots
                    </h2>
                    <p className="text-sm text-gray-500 mt-2">
                        All slots in this batch will have the same session type.
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div>
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Session</label>
                        <select
                            value={formData.session}
                            onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                            required
                            className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                        >
                            <option value="">Select Session</option>
                            {sessionOptions.map(s => (
                                <option key={s._id} value={s._id}>
                                    {getDisplayText(s.title) || 'Untitled Session'} - {getDisplayText(s.tutor?.name ?? s.tutor) || 'Unknown Tutor'} (₹{s.price})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Start Date</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                required
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">End Date</label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                min={formData.startDate}
                                required
                                className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Time Slots (e.g., 10:00-11:00)</label>
                            <button type="button" onClick={addTimeSlot} className="text-sm text-green-600 hover:text-green-700 font-bold">
                                + Add Slot
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.timeSlots.map((slot, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        placeholder="10:00-11:00"
                                        value={slot}
                                        onChange={(e) => updateTimeSlot(idx, e.target.value)}
                                        className="flex-1 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                                        required
                                    />
                                    {formData.timeSlots.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeTimeSlot(idx)}
                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                        >
                                            <XCircle size={18} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Session Type Selection */}
                    <div>
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Session Type</label>
                        <select
                            value={formData.sessionType}
                            onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                            className="w-full mt-2 px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none"
                        >
                            <option value="group">Group Session</option>
                            <option value="oneOnOne">One-on-One Session</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-2">
                            All slots created in this batch will be set to the selected type.
                        </p>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="px-6 py-3 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all">
                            Cancel
                        </button>
                        <button type="submit" className="px-8 py-3 bg-gray-900 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl">
                            Create Slots
                        </button>
                    </div>
                </form>
            </MotionDiv>
        </div>
    );
};

const SlotRow = ({ slot, onToggleStatus }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const isActive = slot.activeStatus === 'active';
    const isBooked = slot.isBooked;
    const isOneOnOne = slot.isOneOnOne;
    const tutorName = getDisplayText(slot.tutor?.name ?? slot.tutor) || 'Unknown Tutor';
    const sessionTitle = getDisplayText(slot.session?.title ?? slot.session) || 'Unknown Session';

    const handleToggle = () => {
        const action = isActive ? 'deactivate' : 'restore';
        const message = isActive
            ? 'Deactivate this slot? It will be hidden and no longer available for booking.'
            : 'Restore this slot? It will become available for booking again.';

        if (window.confirm(message)) {
            onToggleStatus(slot._id, action);
        }
    };

    return (
        <>
            <tr className={`group hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50/50' : ''} ${!isActive ? 'opacity-60' : ''}`}>
                <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-100 flex-shrink-0 flex items-center justify-center">
                            {slot.tutor?.image ? (
                                <img src={slot.tutor.image} alt={tutorName} className="w-full h-full object-cover" />
                            ) : (
                                <User size={20} className="text-gray-400" />
                            )}
                        </div>
                        <div>
                            <p className={`font-bold text-gray-900 ${!isActive ? 'italic' : ''}`}>
                                {sessionTitle}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                                <p className="text-xs text-gray-500">with {tutorName}</p>
                                {isOneOnOne && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-black uppercase">
                                        <UserSingle size={12} />
                                        1:1
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </td>

                <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-500" />
                        <span className="font-medium">{format(new Date(slot.date), 'MMM dd, yyyy')}</span>
                    </div>
                </td>

                <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                        <Clock size={16} className="text-gray-500" />
                        <span className="font-medium">{slot.startTime} - {slot.endTime}</span>
                    </div>
                </td>

                <td className="px-6 py-5 whitespace-nowrap">
                    {slot.activeStatus === 'inactive' ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-black uppercase tracking-wider">
                            <XCircle size={14} />
                            Inactive
                        </span>
                    ) : isBooked ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-red-100 text-red-700 text-xs font-black uppercase tracking-wider">
                            <XCircle size={14} />
                            Booked
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-black uppercase tracking-wider">
                            <CheckCircle size={14} />
                            Available
                        </span>
                    )}
                </td>

                <td className="px-6 py-5">
                    <div className="flex items-center justify-center">
                        <AnimatedToggle
                            isActive={isActive}
                            onToggle={handleToggle}
                            disabled={isBooked}
                        />
                    </div>
                </td>

                <td className="px-6 py-5 text-right">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all text-gray-400 hover:text-gray-900"
                    >
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                </td>
            </tr>

            <AnimatePresence>
                {isExpanded && (
                    <MotionTr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35 }}
                    >
                        <td colSpan="6" className="px-6 py-6 bg-gray-50/30 border-b border-gray-100">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="flex items-center gap-3">
                                    <IndianRupee size={16} className="text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Price</p>
                                        <p className="text-sm font-bold">₹{slot.session?.price || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Clock size={16} className="text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Time Slot</p>
                                        <p className="text-sm font-medium">{slot.startTime} – {slot.endTime}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Calendar size={16} className="text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Full Date</p>
                                        <p className="text-sm font-medium">{format(new Date(slot.date), 'dddd, MMMM dd, yyyy')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {isOneOnOne ? <UserSingle size={16} className="text-purple-600" /> : <Users size={16} className="text-blue-600" />}
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Session Type</p>
                                        <p className={`text-sm font-bold ${isOneOnOne ? 'text-purple-600' : 'text-blue-600'}`}>
                                            {isOneOnOne ? 'One-on-One' : 'Group'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </td>
                    </MotionTr>
                )}
            </AnimatePresence>
        </>
    );
};

const AdminTutorSlots = () => {
  const { user } = useAuth();
    const [slots, setSlots] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

    const SLOTS_API = `${API_URL}/api/v1/admin/tutor-slots`;
    const SESSIONS_API = `${API_URL}/api/v1/admin/session`;

    const getAuthHeaders = useCallback(() => ({
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }), []);

    const fetchSlots = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${SLOTS_API}?includeInactive=true`, { headers: getAuthHeaders() });
            if (!res.ok) throw new Error('Failed to fetch slots');
            const data = await res.json();
            const slotsArray = Array.isArray(data) ? data : data.data || [];
            setSlots(slotsArray);
        } catch (err) {
            console.error(err);
            setSlots([]);
            alert('Failed to load slots');
        } finally {
            setLoading(false);
        }
    }, [SLOTS_API, getAuthHeaders]);

    const fetchSessions = useCallback(async () => {
        try {
            const res = await fetch(SESSIONS_API, { headers: getAuthHeaders() });
            if (!res.ok) throw new Error();
            const response = await res.json();
            const sessionsArray = response.data || response.sessions || response || [];
            setSessions(Array.isArray(sessionsArray) ? sessionsArray : []);
        } catch (err) {
            console.error('Failed to load sessions:', err);
            setSessions([]);
        }
    }, [SESSIONS_API, getAuthHeaders]);

    useEffect(() => {
        fetchSlots();
        fetchSessions();
    }, [fetchSlots, fetchSessions]);

    const handleBulkCreate = async (slotsData) => {
        try {
            const res = await fetch(`${SLOTS_API}/bulk`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(slotsData)
            });

            if (!res.ok) {
                const error = await res.json().catch(() => ({}));
                throw new Error(error.message || 'Failed');
            }

            const result = await res.json();
            const typeLabel = slotsData[0]?.isOneOnOne ? 'One-on-One' : 'Group';
            alert(`Successfully created ${result.created || slotsData.length} ${typeLabel} slots!`);
            fetchSlots();
            setIsBulkModalOpen(false);
        } catch (err) {
            console.error(err);
            if (err.message.toLowerCase().includes('duplicate') || err.message.includes('E11000')) {
                alert('Some slots already exist (active duplicates not allowed) and were skipped. Others may have been created successfully.');
                fetchSlots();
            } else {
                alert(err.message || 'Failed to create bulk slots');
            }
        }
    };

    const handleToggleStatus = async (id, action) => {
        try {
            const url = action === 'restore' ? `${SLOTS_API}/${id}/restore` : `${SLOTS_API}/${id}`;
            const method = action === 'restore' ? 'PATCH' : 'DELETE';

            const res = await fetch(url, {
                method,
                headers: getAuthHeaders()
            });

            if (!res.ok) {
                const error = await res.json().catch(() => ({}));
                throw new Error(error.message || 'Failed');
            }

            await fetchSlots();
        } catch (err) {
            alert(err.message || 'Failed to update slot status');
        }
    };

    const normalizeSearchText = (value) => {
        if (value == null) return '';
        if (typeof value === 'string') return value.toLowerCase();
        if (typeof value === 'number' || typeof value === 'boolean') return String(value).toLowerCase();

        if (typeof value === 'object') {
            if (typeof value.name === 'string') return value.name.toLowerCase();
            if (typeof value.en === 'string') return value.en.toLowerCase();

            const firstName = value.firstName || value.first_name || '';
            const lastName = value.lastName || value.last_name || '';
            const fullName = `${firstName} ${lastName}`.trim();
            if (fullName) return fullName.toLowerCase();
        }

        return '';
    };

    const query = normalizeSearchText(searchTerm);

    const filteredSlots = slots.filter((slot) => {
        if (!query) return true;

        const tutorText = normalizeSearchText(slot.tutor?.name ?? slot.tutor);
        const sessionText = normalizeSearchText(slot.session?.title ?? slot.session);
        const dateText = format(new Date(slot.date), 'MMM dd, yyyy').toLowerCase();
        const typeText = (slot.isOneOnOne ? 'one on one' : 'group').toLowerCase();

        return (
            tutorText.includes(query) ||
            sessionText.includes(query) ||
            dateText.includes(query) ||
            typeText.includes(query)
        );
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
                        Availability Slots
                    </h1>
                    <p className="text-gray-500 font-medium">Manage tutor time slots (Active & Inactive, Group & One-on-One)</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchSlots}
                        disabled={loading}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => setIsBulkModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl"
                    >
                        <Plus size={18} strokeWidth={3} />
                        Bulk Create Slots
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by tutor, session, date, or type (one on one / group)..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Session & Tutor</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Time</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">Active</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(6).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="6" className="px-6 py-8">
                                            <div className="h-16 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredSlots.length > 0 ? (
                                filteredSlots.map(slot => (
                                    <SlotRow
                                        key={slot._id}
                                        slot={slot}
                                        onToggleStatus={handleToggleStatus}
                                    />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center text-gray-400 font-bold">
                                        No availability slots found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <BulkSlotModal
                isOpen={isBulkModalOpen}
                onClose={() => setIsBulkModalOpen(false)}
                sessions={sessions}
                onSave={handleBulkCreate}
            />
        </div>
    );
};

export default AdminTutorSlots;
