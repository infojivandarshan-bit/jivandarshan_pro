import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
    Search,
    Shield,
    ShieldCheck,
    Plus,
    Trash2,
    Settings2,
    RefreshCcw,
    XCircle,
    CheckCircle2,
    ChevronUp,
    ChevronDown,
    ChevronsUpDown,
    Info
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

const AdminRoles = () => {
    const { user } = useAuth();
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedRole, setSelectedRole] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        permissions: []
    });

    useEffect(() => {
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/roles');
            setRoles(response.data.data);
        } catch (error) {
            console.error('Failed to fetch roles:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (role = null) => {
        if (role) {
            setIsEditing(true);
            setSelectedRole(role);
            setFormData({
                name: role.name,
                description: role.description || '',
                permissions: role.permissions || []
            });
        } else {
            setIsEditing(false);
            setSelectedRole(null);
            setFormData({
                name: '',
                description: '',
                permissions: []
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                const response = await api.patch(`/admin/roles/${selectedRole._id}`, formData);
                setRoles(prev => prev.map(r => r._id === selectedRole._id ? response.data.data : r));
            } else {
                const response = await api.post('/admin/roles', formData);
                setRoles(prev => [...prev, response.data.data]);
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
        if (!window.confirm('Are you sure you want to remove this role?')) return;
        try {
            await api.delete(`/admin/roles/${id}`);
            setRoles(prev => prev.filter(r => r._id !== id));
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const columns = useMemo(() => [
        {
            header: 'Role Name',
            accessorKey: 'name',
            cell: ({ row }) => (
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm shadow-sm border border-indigo-100">
                        <Shield size={20} />
                    </div>
                    <div className="flex flex-col text-left">
                        <span className="text-sm font-black text-gray-900 leading-tight tracking-tight uppercase">
                            {row.original.name}
                        </span>
                        {row.original.description && (
                            <span className="text-[11px] text-gray-500 font-bold mt-1 opacity-80 max-w-[200px] truncate">
                                {row.original.description}
                            </span>
                        )}
                    </div>
                </div>
            )
        },
        {
            header: 'Permissions',
            accessorKey: 'permissions',
            cell: ({ row }) => {
                const perms = row.original.permissions || [];
                const grouped = perms.reduce((acc, p) => {
                    const [mod, act] = p.split(':');
                    if (!acc[mod]) acc[mod] = [];
                    acc[mod].push(act);
                    return acc;
                }, {});

                const moduleCount = Object.keys(grouped).length;

                return (
                    <div className="flex flex-wrap gap-2 max-w-md">
                        {perms.length === 0 ? (
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic opacity-50">No permissions</span>
                        ) : (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-xl">
                                <ShieldCheck size={12} className="text-indigo-600" />
                                <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">
                                    {perms.length} Permissions in {moduleCount} Modules
                                </span>
                            </div>
                        )}
                    </div>
                );
            }
        },
        {
            header: 'Type',
            accessorKey: 'isSystem',
            cell: ({ row }) => (
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${row.original.isSystem ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                    {row.original.isSystem ? 'System' : 'Custom'}
                </span>
            )
        },
        {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex justify-end gap-2 pr-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button
                        onClick={() => handleOpenModal(row.original)}
                        className="p-3 bg-white hover:bg-indigo-600 rounded-2xl border border-gray-100 hover:border-indigo-600 text-gray-400 hover:text-white transition-all shadow-sm"
                        title="Edit Role"
                    >
                        <Settings2 size={18} />
                    </button>
                    {!row.original.isSystem && user?.role === 'admin' && (
                        <button
                            onClick={() => handleDelete(row.original._id)}
                            className="p-3 bg-white hover:bg-red-600 rounded-2xl border border-gray-100 hover:border-red-600 text-gray-400 hover:text-white transition-all shadow-sm"
                            title="Delete Role"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
            )
        }
    ], []);

    const table = useReactTable({
        data: roles,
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
            {/* Header Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">Role Management</h1>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">Manage predefined access templates for your team</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchRoles}
                        className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button 
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:translate-y-[-2px] transition-all"
                    >
                        <Plus size={18} strokeWidth={3} /> Create New Role
                    </button>
                </div>
            </div>

            {/* Role List */}
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30">
                    <div className="relative group max-w-2xl mx-auto">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
                        <input
                            type="text"
                            placeholder="Search roles..."
                            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-[2rem] outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
                            value={globalFilter ?? ''}
                            onChange={e => setGlobalFilter(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[300px]">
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
                                    <td colSpan="4" className="px-10 py-32 text-center">
                                        <div className="flex flex-col items-center justify-center gap-4">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-dashed border-gray-200">
                                                <Shield size={40} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">No roles found</h3>
                                                <p className="text-gray-400 font-medium">Create custom roles to simplify permission management.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Role Modal */}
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
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col my-8"
                        >
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                        <ShieldCheck size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{isEditing ? 'Edit Role' : 'New Role Definition'}</h2>
                                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Configure module access for this role</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all">
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Role Name</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="e.g. Content Manager"
                                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
                                        <input
                                            type="text"
                                            placeholder="Briefly describe this role's purpose"
                                            className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-indigo-100 outline-none transition-all font-bold text-sm"
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Permissions Matrix</label>
                                        <div className="flex gap-4">
                                            <button type="button" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest underline hover:text-indigo-800" onClick={() => {
                                                const all = [];
                                                MODULES.forEach(m => MODULE_ACTIONS.forEach(a => all.push(`${m.id}:${a.id}`)));
                                                setFormData({ ...formData, permissions: all });
                                            }}>Select All</button>
                                            <button type="button" className="text-[10px] font-black text-red-600 uppercase tracking-widest underline hover:text-red-800" onClick={() => setFormData({ ...formData, permissions: [] })}>Clear All</button>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 gap-4">
                                        {MODULES.map(m => (
                                            <div key={m.id} className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white hover:border-indigo-100 hover:shadow-sm transition-all group">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-all">
                                                        <Shield size={18} />
                                                    </div>
                                                    <div 
                                                        onClick={() => toggleModuleAll(m.id)}
                                                        className="cursor-pointer"
                                                    >
                                                        <span className="text-[12px] font-black uppercase tracking-tight text-gray-900 group-hover:text-indigo-600">{m.label}</span>
                                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Toggle All Actions</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="grid grid-cols-4 gap-3">
                                                    {MODULE_ACTIONS.map(a => (
                                                        <div
                                                            key={a.id}
                                                            onClick={() => togglePermission(m.id, a.id)}
                                                            className={`flex flex-col items-center gap-2 p-2.5 rounded-xl border transition-all cursor-pointer select-none min-w-[70px] ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'bg-white border-indigo-200 shadow-sm' : 'bg-transparent border-transparent text-gray-400 hover:bg-white/50'}`}
                                                        >
                                                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'}`}>
                                                                {formData.permissions.includes(`${m.id}:${a.id}`) && <CheckCircle2 size={12} className="text-white" strokeWidth={4} />}
                                                            </div>
                                                            <span className={`text-[10px] font-black uppercase tracking-tighter ${formData.permissions.includes(`${m.id}:${a.id}`) ? 'text-indigo-600' : ''}`}>{a.label}</span>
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
                                    className="px-8 py-4 bg-white border border-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all font-sans"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:translate-y-[-2px] transition-all active:scale-95 font-sans"
                                >
                                    {isEditing ? 'Update Role' : 'Create Role'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminRoles;
