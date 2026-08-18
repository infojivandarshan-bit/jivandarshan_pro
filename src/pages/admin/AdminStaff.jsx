import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
    Search,
    User,
    Mail,
    Calendar,
    UserX,
    Shield,
    CheckCircle2,
    XCircle,
    ChevronUp,
    ChevronDown,
    ChevronsUpDown,
    ChevronLeft,
    ChevronRight,
    Settings2,
    RefreshCcw,
    Plus,
    Key,
    UserPlus,
    Trash2,
    ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    getFilteredRowModel,
    getSortedRowModel,
    getPaginationRowModel,
} from '@tanstack/react-table';

const MODULE_ACTIONS = [
    { id: 'view', label: 'View', color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { id: 'create', label: 'Create', color: 'bg-green-50 text-green-700 border-green-100' },
    { id: 'update', label: 'Update', color: 'bg-amber-50 text-amber-700 border-amber-100' },
    { id: 'delete', label: 'Delete', color: 'bg-red-50 text-red-700 border-red-100' }
];

const MODULES = [
    { id: 'customers', label: 'Customers' },
    { id: 'courses', label: 'Courses' },
    { id: 'exams', label: 'Online Exams' },
    { id: 'programs', label: 'Programs' },
    { id: 'enrollments', label: 'Enrollments' },
    { id: 'blogs', label: 'Blogs' },
    { id: 'events', label: 'Events' },
    { id: 'team', label: 'Team' },
    { id: 'categories', label: 'Categories' },
    { id: 'diseases', label: 'Diseases' },
    { id: 'products', label: 'Products' },
    { id: 'personal_sessions', label: 'Sessions/Slots' },
    { id: 'recipes', label: 'Recipes' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'contacts', label: 'Contacts' },
    { id: 'locations', label: 'Locations' },
    { id: 'donations', label: 'Donations' },
    { id: 'newsletter', label: 'Newsletter' },
    { id: 'gst_master', label: 'GST Master' },
];

const AdminStaff = () => {
    const { user } = useAuth();
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedMember, setSelectedMember] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [roles, setRoles] = useState([]);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        staffRole: '',
        permissions: []
    });

    useEffect(() => {
        fetchStaff();
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        try {
            const response = await api.get('/admin/roles');
            setRoles(response.data.data);
        } catch (error) {
            console.error('Failed to fetch roles:', error);
        }
    };

    const fetchStaff = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/staff');
            setStaff(response.data.data);
        } catch (error) {
            console.error('Failed to fetch staff:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (member = null) => {
        if (member) {
            setIsEditing(true);
            setSelectedMember(member);
            setFormData({
                firstName: member.firstName,
                lastName: member.lastName,
                email: member.email,
                permissions: member.permissions || [],
                staffRole: member.staffRole?._id || member.staffRole || '',
                password: '' // Don't show password
            });
        } else {
            setIsEditing(false);
            setSelectedMember(null);
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                password: '',
                staffRole: '',
                permissions: []
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                const response = await api.patch(`/admin/staff/${selectedMember._id}`, formData);
                setStaff(prev => prev.map(s => s._id === selectedMember._id ? response.data.data : s));
            } else {
                const response = await api.post('/admin/staff', formData);
                setStaff(prev => [...prev, response.data.data]);
            }
            setShowModal(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Operation failed');
        }
    };

    const togglePermission = (moduleId, actionId) => {
        const permId = `${moduleId}:${actionId}`;
        setFormData(prev => ({
            ...prev,
            permissions: prev.permissions.includes(permId)
                ? prev.permissions.filter(p => p !== permId)
                : [...prev.permissions, permId]
        }));
    };

    const toggleModuleAll = (moduleId) => {
        const modulePerms = MODULE_ACTIONS.map(a => `${moduleId}:${a.id}`);
        const hasAll = modulePerms.every(p => formData.permissions.includes(p));

        setFormData(prev => ({
            ...prev,
            permissions: hasAll
                ? prev.permissions.filter(p => !modulePerms.includes(p))
                : [...new Set([...prev.permissions, ...modulePerms])]
        }));
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this staff member?')) return;
        try {
            await api.delete(`/admin/staff/${id}`);
            setStaff(prev => prev.filter(s => s._id !== id));
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const columns = useMemo(() => [
        {
            header: 'Staff Member',
            accessorKey: 'firstName',
            cell: ({ row }) => {
                const s = row.original;
                const initials = (s.firstName?.[0] || '') + (s.lastName?.[0] || '');
                return (
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm uppercase shadow-sm border border-indigo-100">
                            {initials || <User size={20} />}
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-sm font-black text-gray-900 leading-tight tracking-tight">
                                {s.firstName} {s.lastName}
                            </span>
                            <span className="text-[11px] text-gray-500 font-bold flex items-center gap-1.5 mt-1 opacity-80">
                                <Mail size={12} strokeWidth={2.5} className="text-gray-400" /> {s.email}
                            </span>
                            {s.staffRole && (
                                <span className="text-[10px] text-indigo-600 font-black uppercase tracking-widest mt-1 flex items-center gap-1">
                                    <Shield size={10} strokeWidth={3} /> {typeof s.staffRole === 'object' ? s.staffRole.name : 'Custom Role'}
                                </span>
                            )}
                        </div>
                    </div>
                );
            }
        },
        {
            header: 'Access Rights',
            accessorKey: 'permissions',
            cell: ({ row }) => {
                const perms = row.original.permissions || [];
                // Group by module for cleaner display
                const grouped = perms.reduce((acc, p) => {
                    const [mod, act] = p.split(':');
                    if (!acc[mod]) acc[mod] = [];
                    acc[mod].push(act);
                    return acc;
                }, {});

                return (
                    <div className="flex flex-col gap-2 max-w-md">
                        {Object.keys(grouped).length === 0 ? (
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic">No rights assigned</span>
                        ) : Object.entries(grouped).map(([mod, acts]) => (
                            <div key={mod} className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-indigo-600 uppercase w-20 truncate">{mod.replace('_', ' ')}</span>
                                <div className="flex gap-1">
                                    {acts.map(a => (
                                        <span key={a} className={`px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter border ${MODULE_ACTIONS.find(ma => ma.id === a)?.color || 'bg-gray-50'}`}>
                                            {a}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                );
            }
        },
        {
            header: 'Account Status',
            accessorKey: 'isActive',
            cell: ({ row }) => {
                const s = row.original;
                return (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${s.isActive ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                        {s.isActive ? <CheckCircle2 size={12} strokeWidth={3} /> : <XCircle size={12} strokeWidth={3} />}
                        {s.isActive ? 'Active' : 'Disabled'}
                    </span>
                );
            }
        },
        {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex justify-end gap-2 pr-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button
                        onClick={() => handleOpenModal(row.original)}
                        className="p-3 bg-white hover:bg-indigo-600 rounded-2xl border border-gray-100 hover:border-indigo-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-indigo-100"
                        title="Edit Permissions"
                    >
                        <Settings2 size={18} />
                    </button>
                    {user?.role === 'admin' && (
                        <button
                            onClick={() => handleDelete(row.original._id)}
                            className="p-3 bg-white hover:bg-red-600 rounded-2xl border border-gray-100 hover:border-red-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-red-100"
                            title="Delete Account"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
            )
        }
    ], []);

    const table = useReactTable({
        data: staff,
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } }
    });

    return (
        <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchStaff}
                        className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button 
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:translate-y-[-2px] transition-all active:scale-95"
                    >
                        <UserPlus size={18} strokeWidth={3} /> Add Staff Member
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <div className="px-5 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center gap-3">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Staff</span>
                        <span className="text-xl font-black text-gray-900 leading-none">{staff.length}</span>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30">
                    <div className="relative group max-w-2xl mx-auto">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name, email or rights..."
                            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-[2rem] outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
                            value={globalFilter ?? ''}
                            onChange={e => setGlobalFilter(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full border-collapse">
                        <thead>
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id} className="bg-white border-b border-gray-50">
                                    {headerGroup.headers.map(header => (
                                        <th key={header.id} className="px-10 py-7 text-left">
                                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(3).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="4" className="px-10 py-10">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-50 rounded-2xl" />
                                                <div className="h-4 w-48 bg-gray-50 rounded-lg" />
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : table.getRowModel().rows.length > 0 ? (
                                table.getRowModel().rows.map(row => (
                                    <tr key={row.id} className="group hover:bg-gray-50/50 transition-all duration-300">
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id} className="px-10 py-6 whitespace-nowrap">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-10 py-40">
                                        <div className="flex flex-col items-center justify-center gap-4 text-center">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-dashed border-gray-200">
                                                <UserX size={40} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">No editors found</h3>
                                                <p className="text-gray-400 font-medium">Create staff accounts to delegate management tasks.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col my-8"
                        >
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                        <ShieldCheck size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{isEditing ? 'Edit Staff' : 'New Staff Account'}</h2>
                                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Define access rights and credentials</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all">
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[65vh]">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm"
                                            value={formData.firstName}
                                            onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm"
                                            value={formData.lastName}
                                            onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600" size={18} />
                                        <input
                                            required
                                            disabled={isEditing}
                                            type="email"
                                            className={`w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Predefined Role (Optional)</label>
                                    <div className="relative group">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600 pointer-events-none">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <select
                                            className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm appearance-none"
                                            value={formData.staffRole}
                                            onChange={e => {
                                                const roleId = e.target.value;
                                                setFormData({ 
                                                    ...formData, 
                                                    staffRole: roleId
                                                });
                                            }}
                                        >
                                            <option value="">No Role (Manual Permissions Only)</option>
                                            {roles.map(r => (
                                                <option key={r._id} value={r._id}>{r.name}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                            <ChevronDown size={18} />
                                        </div>
                                    </div>
                                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest ml-1">Assigning a role adds its permissions to this user.</p>
                                </div>

                                {!isEditing && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Initial Password</label>
                                        <div className="relative group">
                                            <Key className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600" size={18} />
                                            <input
                                                required
                                                type="text"
                                                className="w-full pl-14 pr-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm"
                                                value={formData.password}
                                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Granular Permissions</label>
                                        <div className="flex gap-4">
                                            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest underline cursor-pointer" onClick={() => {
                                                const all = [];
                                                MODULES.forEach(m => MODULE_ACTIONS.forEach(a => all.push(`${m.id}:${a.id}`)));
                                                setFormData({ ...formData, permissions: all });
                                            }}>
                                                Select All
                                            </span>
                                            <span className="text-[10px] font-black text-red-600 uppercase tracking-widest underline cursor-pointer" onClick={() => setFormData({ ...formData, permissions: [] })}>
                                                Clear All
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        {MODULES.map(m => (
                                            <div key={m.id} className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-400">
                                                        <Shield size={16} />
                                                    </div>
                                                    <div 
                                                        onClick={() => toggleModuleAll(m.id)}
                                                        className="cursor-pointer group"
                                                    >
                                                        <span className="text-[11px] font-black uppercase tracking-tight text-gray-900 group-hover:text-indigo-600 transition-colors">{m.label}</span>
                                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Full Access Toggle</p>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    {MODULE_ACTIONS.map(a => (
                                                        <div
                                                            key={a.id}
                                                            onClick={() => togglePermission(m.id, a.id)}
                                                            className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer select-none min-w-[60px] ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'bg-white border-indigo-200 shadow-sm' : 'bg-transparent border-transparent text-gray-400 hover:bg-white/50'}`}
                                                        >
                                                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'}`}>
                                                                {formData.permissions.includes(`${m.id}:${a.id}`) && <CheckCircle2 size={10} className="text-white" strokeWidth={4} />}
                                                            </div>
                                                            <span className={`text-[9px] font-black uppercase tracking-tighter ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'text-indigo-600' : ''}`}>{a.label}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </form>

                            <div className="p-8 border-t border-gray-50 bg-gray-50/30 flex justify-end gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-8 py-4 bg-white border border-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:translate-y-[-2px] transition-all active:scale-95"
                                >
                                    {isEditing ? 'Update Rights' : 'Create Account'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminStaff;
