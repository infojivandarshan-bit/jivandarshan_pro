import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";

import {
    Search,
    RefreshCcw,
    Plus,
    XCircle,
    ChevronUp,
    ChevronDown,
    Settings2,
    Trash2,
    Grid,
    LayoutGrid,
    ToggleLeft,
    ToggleRight,
    Ban,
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

const AdminCategories = () => {
    const { user } = useAuth();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedCategory, setSelectedCategory] = useState(null);

    const initialFormState = { name: '', description: '' };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            // Always fetch all categories (active + inactive)
            const response = await api.get('/admin/categories', {
                params: { includeInactive: true },
            });
            setCategories(response.data.data);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            alert('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (mode, category = null) => {
        setModalMode(mode);
        if (mode === 'edit' && category) {
            setFormData({
                name: category.name || '',
                description: category.description || '',
            });
            setSelectedCategory(category);
        } else {
            setFormData(initialFormState);
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (modalMode === 'create') {
                await api.post('/admin/categories', formData);
            } else {
                await api.patch(`/admin/categories/${selectedCategory._id}`, formData);
            }
            fetchCategories();
            setShowModal(false);
        } catch (error) {
            console.error('Failed to save category:', error);
            alert('Failed to save category.');
        } finally {
            setLoading(false);
        }
    };

    const toggleCategoryStatus = async (category) => {
        const action = category.status === 'active' ? 'deactivate' : 'restore';
        const confirmMessage =
            action === 'deactivate'
                ? 'Are you sure you want to deactivate this category?'
                : 'Are you sure you want to restore this category?';

        if (!window.confirm(confirmMessage)) return;

        try {
            // If you have a dedicated restore endpoint: use PATCH /restore
            // Otherwise, reuse DELETE to toggle (as before)
            if (action === 'restore') {
                await api.patch(`/admin/categories/${category._id}/restore`);
            } else {
                await api.delete(`/admin/categories/${category._id}`);
            }
            fetchCategories();
        } catch (error) {
            console.error('Failed to update category status:', error);
            alert('Failed to update category status');
        }
    };

    const columns = useMemo(() => [
        {
            header: 'Name',
            accessorKey: 'name',
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                        <Grid size={20} />
                    </div>
                    <span className="font-bold text-gray-900">{row.original.name}</span>
                </div>
            ),
        },
        {
            header: 'Slug',
            accessorKey: 'slug',
            cell: ({ row }) => (
                <span className="text-gray-500 font-medium text-xs bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                    /{row.original.slug}
                </span>
            ),
        },
        {
            header: 'Description',
            accessorKey: 'description',
            cell: ({ row }) => (
                <span className="text-gray-600 text-sm truncate max-w-xs block">
                    {row.original.description || '-'}
                </span>
            ),
        },
        {
            header: 'Status',
            accessorKey: 'status',
            cell: ({ row }) => {
                const isActive = row.original.status === 'active';
                return (
                    <div className="flex items-center gap-2">
                        {isActive ? (
                            <ToggleRight className="text-green-600" size={20} />
                        ) : (
                            <ToggleLeft className="text-gray-400" size={20} />
                        )}
                        <span className={`font-bold text-sm ${isActive ? 'text-green-700' : 'text-gray-500'}`}>
                            {isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                );
            },
        },
        {
            header: '',
            id: 'actions',
            cell: ({ row }) => {
                const category = row.original;
                const isActive = category.status === 'active';

                return (
                    <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {hasPermission(user, 'categories:update') && (
                            <>
                                <button
                                    onClick={() => handleOpenModal('edit', category)}
                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                    title="Edit"
                                >
                                    <Settings2 size={18} />
                                </button>
                                <button
                                    onClick={() => toggleCategoryStatus(category)}
                                    className={`p-2 rounded-lg transition-all ${isActive
                                        ? 'text-red-600 hover:bg-red-50'
                                        : 'text-green-600 hover:bg-green-50'
                                        }`}
                                    title={isActive ? 'Deactivate' : 'Activate'}
                                >
                                    {isActive ? <Ban size={18} /> : <ToggleRight size={18} />}
                                </button>
                            </>
                        )}
                    </div>
                );
            },
        },
    ], []);

    const table = useReactTable({
        data: categories,
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, columnId, filterValue) => {
            const value = filterValue.toLowerCase();
            return row.original.name.toLowerCase().includes(value);
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } },
    });

    return (
        <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchCategories}
                        className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {hasPermission(user, 'categories:create') && (
                        <button
                            onClick={() => handleOpenModal('create')}
                            className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200"
                        >
                            <Plus size={18} strokeWidth={3} /> Create Category
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30">
                    <div className="relative group max-w-2xl mx-auto">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
                        <input
                            type="text"
                            placeholder="Search categories..."
                            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-[2rem] outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
                            value={globalFilter ?? ''}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full border-collapse">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id} className="bg-white border-b border-gray-50">
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-10 py-7 text-left group/th cursor-pointer select-none"
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover/th:text-gray-900 transition-colors">
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </span>
                                                {header.column.getIsSorted() && (
                                                    header.column.getIsSorted() === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                                                )}
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-10 py-20 text-center text-gray-400">
                                        Loading...
                                    </td>
                                </tr>
                            ) : table.getRowModel().rows.length > 0 ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr key={row.id} className="group hover:bg-gray-50/50 transition-all duration-300">
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-10 py-6 whitespace-nowrap">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-10 py-40 text-center">
                                        <h3 className="text-xl font-black text-gray-900">No categories found</h3>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
                        >
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                        <LayoutGrid size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">
                                            {modalMode === 'create' ? 'New Category' : 'Edit Category'}
                                        </h2>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"
                                >
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                        Category Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Development"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                        Description
                                    </label>
                                    <textarea
                                        rows="4"
                                        className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Optional description..."
                                    />
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <button
                                        type="submit"
                                        className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all"
                                    >
                                        {modalMode === 'create' ? 'Create Category' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminCategories;