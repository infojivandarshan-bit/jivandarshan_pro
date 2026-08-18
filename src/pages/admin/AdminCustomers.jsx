import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import {
    Search,
    User,
    Mail,
    Calendar,
    UserX,
    Users,
    Shield,
    Briefcase,
    CheckCircle2,
    XCircle,
    ChevronUp,
    ChevronDown,
    ChevronsUpDown,
    ChevronLeft,
    ChevronRight,
    Settings2,
    Filter,
    Download,
    RefreshCcw,
    Plus,
    Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import AdminWishlistModal from '../../components/admin/AdminWishlistModal';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    getFilteredRowModel,
    getSortedRowModel,
    getPaginationRowModel,
} from '@tanstack/react-table';

const AdminCustomers = () => {
    const { user } = useAuth();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showProfModal, setShowProfModal] = useState(false);
    const [showWishlistModal, setShowWishlistModal] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/customers');
            setCustomers(response.data.data);
        } catch (error) {
            console.error('Failed to fetch customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        setUpdatingId(id);
        try {
            await api.patch(`/admin/customers/${id}/status`);
            setCustomers(prev => prev.map(c =>
                c._id === id ? { ...c, isActive: !currentStatus } : c
            ));
            if (selectedCustomer?._id === id) {
                setSelectedCustomer(prev => ({ ...prev, isActive: !currentStatus }));
            }
        } catch (error) {
            console.error('Status toggle failed:', error);
        } finally {
            setUpdatingId(null);
        }
    };

    const toggleProfessionalStatus = async (id, newStatus) => {
        try {
            const response = await api.patch(`/admin/customers/${id}/professional`, { isProfessional: newStatus });
            setCustomers(prev => prev.map(c =>
                c._id === id ? response.data.data : c
            ));
            if (selectedCustomer?._id === id) {
                setSelectedCustomer(response.data.data);
            }
        } catch (error) {
            console.error('Professional status toggle failed:', error);
        }
    };

    const updateProfessionalDetails = async (id, details) => {
        try {
            const response = await api.patch(`/admin/customers/${id}/professional`, details);
            const updatedUser = response.data.data;
            setCustomers(prev => prev.map(c =>
                c._id === id ? updatedUser : c
            ));
            if (selectedCustomer?._id === id) {
                setSelectedCustomer(updatedUser);
            }
        } catch (error) {
            console.error('Professional details update failed:', error);
        }
    };

    const stats = useMemo(() => {
        const total = customers.length;
        const professional = customers.filter(c => c.isProfessional).length;
        const active = customers.filter(c => c.isActive).length;
        return { total, professional, active };
    }, [customers]);

    const columns = useMemo(() => [
        {
            header: 'Customer',
            accessorKey: 'firstName',
            cell: ({ row }) => {
                const c = row.original;
                const initials = (c.firstName?.[0] || '') + (c.lastName?.[0] || '');
                return (
                    <div className="flex items-center gap-4">
                        <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm uppercase shadow-sm border transition-all ${c.isProfessional ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                            {initials || <User size={20} />}
                            {c.isActive && (
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                            )}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-900 leading-tight tracking-tight">
                                {c.firstName} {c.lastName}
                            </span>
                            <span className="text-[11px] text-gray-500 font-bold flex items-center gap-1.5 mt-1 opacity-80">
                                <Mail size={12} strokeWidth={2.5} className="text-gray-400" /> {c.email}
                            </span>
                        </div>
                    </div>
                );
            }
        },
        {
            header: 'Credentials',
            accessorKey: 'role',
            cell: ({ row }) => {
                const c = row.original;
                return (
                    <div className="flex flex-wrap gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${c.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                            <Shield size={12} strokeWidth={3} /> {c.role}
                        </span>
                        {c.isProfessional && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm animate-pulse-slow">
                                <Briefcase size={12} strokeWidth={3} /> Professional
                            </span>
                        )}
                    </div>
                );
            }
        },
        {
            header: 'Engagement',
            accessorKey: 'isActive',
            cell: ({ row }) => {
                const c = row.original;
                const isUpdating = updatingId === c._id;
                return (
                    <button
                        disabled={isUpdating || !hasPermission(user, 'customers:update')}
                        onClick={() => toggleStatus(c._id, c.isActive)}
                        className={`group relative flex items-center gap-2.5 px-4 py-2 rounded-2xl border transition-all duration-300 font-black uppercase tracking-widest text-[10px] shadow-sm active:scale-95 ${c.isActive ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300' : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300'} ${isUpdating || !hasPermission(user, 'customers:update') ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                        {c.isActive ? <CheckCircle2 size={14} strokeWidth={3} /> : <XCircle size={14} strokeWidth={3} />}
                        <span>{c.isActive ? 'Active Member' : 'Account Disabled'}</span>
                    </button>
                );
            }
        },
        {
            header: 'Registration',
            accessorKey: 'createdAt',
            cell: ({ row }) => (
                <div className="flex items-center gap-2.5 text-gray-400 group-hover:text-gray-900 transition-colors">
                    <Calendar size={16} strokeWidth={2.5} className="opacity-50 group-hover:opacity-100" />
                    <span className="text-[11px] font-black uppercase tracking-widest">
                        {new Date(row.original.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                </div>
            )
        },
        {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex justify-end gap-2 pr-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    {hasPermission(user, 'customers:view') && (
                        <button
                            onClick={() => {
                                setSelectedCustomer(row.original);
                                setShowWishlistModal(true);
                            }}
                            className="p-3 bg-white hover:bg-pink-600 rounded-2xl border border-gray-100 hover:border-pink-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-pink-100"
                            title="View Customer Wishlist"
                        >
                            <Heart size={18} />
                        </button>
                    )}
                    {hasPermission(user, 'customers:update') && (
                        <button
                            onClick={() => {
                                setSelectedCustomer(row.original);
                                setShowProfModal(true);
                            }}
                            className="p-3 bg-white hover:bg-indigo-600 rounded-2xl border border-gray-100 hover:border-indigo-600 text-gray-400 hover:text-white transition-all shadow-sm hover:shadow-indigo-100"
                            title="Moderate Professional Data"
                        >
                            <Settings2 size={18} />
                        </button>
                    )}
                </div>
            )
        }
    ], [updatingId]);

    const table = useReactTable({
        data: customers,
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, columnId, filterValue) => {
            const value = String(filterValue).toLowerCase();
            const customer = row.original;

            // Check primary fields
            if (customer.firstName?.toLowerCase().includes(value)) return true;
            if (customer.lastName?.toLowerCase().includes(value)) return true;
            if (customer.email?.toLowerCase().includes(value)) return true;
            if (customer.role?.toLowerCase().includes(value)) return true;

            // Check professional details if available
            if (customer.isProfessional && customer.professionalDetails) {
                if (customer.professionalDetails.businessName?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.businessType?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.website?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.phone?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.address?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.city?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.state?.toLowerCase().includes(value)) return true;
                if (customer.professionalDetails.zipCode?.toLowerCase().includes(value)) return true;
            }

            // Check status
            if (customer.isActive && 'active member'.includes(value)) return true;
            if (!customer.isActive && 'account disabled'.includes(value)) return true;

            // Check registration date (simple string match for now)
            const createdAtDate = new Date(customer.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }).toLowerCase();
            if (createdAtDate.includes(value)) return true;

            return false;
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: { pageSize: 10 }
        }
    });

    return (
        <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchCustomers}
                        className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center"
                        title="Refresh Customers"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {hasPermission(user, 'customers:create') && (
                        <button className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:translate-y-[-2px] transition-all active:scale-95">
                            <Plus size={18} strokeWidth={3} /> Invite User
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <div className="px-5 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm flex items-center gap-3">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</span>
                        <span className="text-xl font-black text-gray-900 leading-none">{stats.total}</span>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
                {/* Search Bar Container */}
                <div className="p-8 border-b border-gray-50 bg-gray-50/30">
                    <div className="relative group max-w-2xl mx-auto">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
                        <input
                            type="text"
                            placeholder="Find patterns in names, emails, roles..."
                            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-[2rem] outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
                            value={globalFilter ?? ''}
                            onChange={e => setGlobalFilter(e.target.value)}
                        />
                    </div>
                </div>

                {/* Professional Table */}
                <div className="overflow-x-auto min-h-[600px]">
                    <table className="w-full border-collapse">
                        <thead>
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id} className="bg-white border-b border-gray-50">
                                    {headerGroup.headers.map(header => (
                                        <th
                                            key={header.id}
                                            className="px-10 py-7 text-left group/th cursor-pointer select-none"
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover/th:text-gray-900 transition-colors">
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </span>
                                                <div className="flex flex-col text-gray-300 group-hover/th:text-indigo-400 transition-colors">
                                                    {header.column.getIsSorted() === 'asc' ? <ChevronUp size={12} strokeWidth={3} /> :
                                                        header.column.getIsSorted() === 'desc' ? <ChevronDown size={12} strokeWidth={3} /> :
                                                            <ChevronsUpDown size={12} className="opacity-0 group-hover/th:opacity-100" />}
                                                </div>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(10).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="px-10 py-10">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gray-50 rounded-2xl" />
                                                <div className="space-y-2">
                                                    <div className="h-4 w-48 bg-gray-50 rounded-lg" />
                                                    <div className="h-3 w-32 bg-gray-50/50 rounded-lg" />
                                                </div>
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
                                    <td colSpan="5" className="px-10 py-40">
                                        <div className="flex flex-col items-center justify-center gap-4 text-center">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-dashed border-gray-200">
                                                <UserX size={40} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">No members found</h3>
                                                <p className="text-gray-400 font-medium">Try adjusting your filters or search keywords.</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-8 border-t border-gray-50 flex items-center justify-between bg-gray-50/30">
                    <div className="flex items-center gap-4">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
                            Total Records: <span className="text-gray-900">{customers.length}</span>
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Rows per page</span>
                            <select
                                className="bg-white border border-gray-100 rounded-xl px-3 py-1.5 text-xs font-black text-gray-900 uppercase tracking-widest outline-none focus:border-indigo-400 shadow-sm"
                                value={table.getState().pagination.pageSize}
                                onChange={e => table.setPageSize(Number(e.target.value))}
                            >
                                {[10, 20, 50, 100].map(pageSize => (
                                    <option key={pageSize} value={pageSize}>{pageSize}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            className="p-2 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-900 hover:text-white transition-all disabled:opacity-30 shadow-sm"
                        >
                            <ChevronLeft className="w-5 h-5 text-green-900" />
                        </button>
                        <div className="flex items-center gap-1.5 px-6">
                            <span className="text-xs font-black text-gray-900 uppercase tracking-widest">{table.getState().pagination.pageIndex + 1}</span>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">of</span>
                            <span className="text-xs font-black text-gray-900 uppercase tracking-widest">{table.getPageCount()}</span>
                        </div>
                        <button
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            className="p-2 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-900 hover:text-white transition-all disabled:opacity-30 shadow-sm"
                        >
                            <ChevronRight className="w-5 h-5 text-green-900" />
                        </button>
                    </div>
                </div>
            </div>


            {/* Professional Details Modal */}
            <AnimatePresence>
                {showProfModal && selectedCustomer && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowProfModal(false)}
                            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            {/* Modal Header */}
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                        <Briefcase size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">Professional Data</h2>
                                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Modifying {selectedCustomer.firstName}'s status</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowProfModal(false)}
                                    className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 hover:border-gray-200 transition-all"
                                >
                                    <XCircle size={24} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-8 overflow-y-auto custom-scrollbar space-y-8">
                                {/* Professional Toggle */}
                                <div className="flex items-center justify-between p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100/50">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${selectedCustomer.isProfessional ? 'bg-indigo-600 text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>
                                            <Shield size={20} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-900 uppercase tracking-tight">Professional Account</p>
                                            <p className="text-xs font-medium text-indigo-600/70">{selectedCustomer.isProfessional ? 'Currently verified professional' : 'Standard customer account'}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => toggleProfessionalStatus(selectedCustomer._id, !selectedCustomer.isProfessional)}
                                        className={`w-14 h-8 rounded-full transition-all relative ${selectedCustomer.isProfessional ? 'bg-indigo-600' : 'bg-gray-200'}`}
                                    >
                                        <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all ${selectedCustomer.isProfessional ? 'left-7' : 'left-1'}`} />
                                    </button>
                                </div>

                                {selectedCustomer.isProfessional && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Business Name</label>
                                            <div className="relative group">
                                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-600 transition-colors" size={16} />
                                                <input
                                                    type="text"
                                                    placeholder="Enter business name"
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 transition-all text-sm font-bold"
                                                    defaultValue={selectedCustomer.professionalDetails?.businessName}
                                                    onBlur={(e) => updateProfessionalDetails(selectedCustomer._id, { businessName: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">GST Number</label>
                                            <input
                                                type="text"
                                                placeholder="GSTIN/Tax ID"
                                                className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 transition-all text-sm font-bold"
                                                defaultValue={selectedCustomer.professionalDetails?.gstNumber}
                                                onBlur={(e) => updateProfessionalDetails(selectedCustomer._id, { gstNumber: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Specialization</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Yoga, Nutrition"
                                                className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 transition-all text-sm font-bold"
                                                defaultValue={selectedCustomer.professionalDetails?.specialization}
                                                onBlur={(e) => updateProfessionalDetails(selectedCustomer._id, { specialization: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Experience (Years)</label>
                                            <input
                                                type="number"
                                                placeholder="Years"
                                                className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 transition-all text-sm font-bold"
                                                defaultValue={selectedCustomer.professionalDetails?.experienceYears}
                                                onBlur={(e) => updateProfessionalDetails(selectedCustomer._id, { experienceYears: e.target.value })}
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Business Address</label>
                                            <textarea
                                                rows="3"
                                                placeholder="Full street address..."
                                                className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/50 transition-all text-sm font-bold resize-none"
                                                defaultValue={selectedCustomer.professionalDetails?.address}
                                                onBlur={(e) => updateProfessionalDetails(selectedCustomer._id, { address: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-8 border-t border-gray-50 bg-gray-50/30 flex justify-end">
                                <button
                                    onClick={() => setShowProfModal(false)}
                                    className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:translate-y-[-2px] transition-all active:scale-95"
                                >
                                    Finish Editing
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AdminWishlistModal
                isOpen={showWishlistModal}
                onClose={() => setShowWishlistModal(false)}
                customer={selectedCustomer}
            />

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D1D5DB; }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }
                .animate-pulse-slow { animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
            `}} />
        </div>
    );
};

export default AdminCustomers;
