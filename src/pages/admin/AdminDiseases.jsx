import React, { useState, useEffect, useMemo, useRef } from 'react';
import api from '../../services/api';
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";

import {
    Search, RefreshCcw, Plus, XCircle, ChevronUp, ChevronDown,
    Settings2, Trash2, Grid, LayoutGrid, ToggleLeft, ToggleRight, Ban, Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    useReactTable, getCoreRowModel, flexRender, getFilteredRowModel,
    getSortedRowModel, getPaginationRowModel
} from '@tanstack/react-table';

const AdminDiseases = () => {
    const { user } = useAuth();

    const [diseases, setDiseases] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedDisease, setSelectedDisease] = useState(null);
    const [activeLang, setActiveLang] = useState('en');
    
    const fileInputRef = useRef(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);

    const initialLangObj = { en: '', hi: '', gu: '' };
    const initialFormState = {
        name: { ...initialLangObj },
        heroTitle: { ...initialLangObj },
        heroDesc: { ...initialLangObj },
        problemTitle: { ...initialLangObj },
        problemSubtitle: { ...initialLangObj },
        problemWhyPoints: [{ ...initialLangObj }],
        problemWhatPoints: [{ ...initialLangObj }],
        problemWhoPoints: [{ ...initialLangObj }],
        courseFocus1: { ...initialLangObj },
        courseName1: { ...initialLangObj },
        courseDesc1: { ...initialLangObj },
        courseIncludes1: [{ ...initialLangObj }],
        courseLink1: '',
        suggestedProgram: '',
        ytLink: '',
        thumbnail: null
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchDiseases();
        fetchPrograms();
    }, []);

    const fetchPrograms = async () => {
        try {
            const response = await api.get('admin/programs');
            const data = response.data.data || [];
            console.log('Programs fetched:', data.length);
            setPrograms(data);
        } catch (error) {
            console.error('Failed to fetch programs:', error);
        }
    };

    const fetchDiseases = async () => {
        setLoading(true);
        try {
            const response = await api.get('admin/diseases');
            setDiseases(response.data.data);
        } catch (error) {
            console.error('Failed to fetch diseases:', error);
            alert('Failed to load diseases');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (mode, disease = null) => {
        setModalMode(mode);
        setActiveLang('en');
        if (mode === 'edit' && disease) {
            setFormData({
                name: disease.name || { ...initialLangObj },
                heroTitle: disease.heroTitle || { ...initialLangObj },
                heroDesc: disease.heroDesc || { ...initialLangObj },
                problemTitle: disease.problemTitle || { ...initialLangObj },
                problemSubtitle: disease.problemSubtitle || { ...initialLangObj },
                problemWhyPoints: disease.problemWhyPoints?.length ? disease.problemWhyPoints : [{ ...initialLangObj }],
                problemWhatPoints: disease.problemWhatPoints?.length ? disease.problemWhatPoints : [{ ...initialLangObj }],
                problemWhoPoints: disease.problemWhoPoints?.length ? disease.problemWhoPoints : [{ ...initialLangObj }],
                courseFocus1: disease.courseFocus1 || { ...initialLangObj },
                courseName1: disease.courseName1 || { ...initialLangObj },
                courseDesc1: disease.courseDesc1 || { ...initialLangObj },
                courseIncludes1: disease.courseIncludes1?.length ? disease.courseIncludes1 : [{ ...initialLangObj }],
                courseLink1: disease.courseLink1 || '',
                suggestedProgram: disease.suggestedProgram?._id || disease.suggestedProgram || '',
                ytLink: disease.ytLink || '',
                thumbnail: null
            });
            setThumbnailPreview(disease.thumbnail ? `${import.meta.env.VITE_API_URL}${disease.thumbnail}` : null);
            setSelectedDisease(disease);
        } else {
            setFormData(initialFormState);
            setThumbnailPreview(null);
        }
        setShowModal(true);
    };

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, thumbnail: file }));
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const handleLangChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: { ...prev[field], [activeLang]: value }
        }));
    };

    const handleArrayChange = (field, index, value) => {
        setFormData(prev => {
            const newArr = [...prev[field]];
            newArr[index] = { ...newArr[index], [activeLang]: value };
            return { ...prev, [field]: newArr };
        });
    };

    const addArrayItem = (field) => {
        setFormData(prev => ({
            ...prev,
            [field]: [...prev[field], { ...initialLangObj }]
        }));
    };

    const removeArrayItem = (field, index) => {
        setFormData(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const submitData = new FormData();
            
            // Append scalar text fields
            submitData.append('courseLink1', formData.courseLink1);
            submitData.append('suggestedProgram', formData.suggestedProgram);
            submitData.append('ytLink', formData.ytLink);
            if (formData.thumbnail) {
                submitData.append('thumbnail', formData.thumbnail);
            }

            // Append object/array fields as JSON strings
            const jsonFields = [
                'name', 'heroTitle', 'heroDesc', 
                'problemTitle', 'problemSubtitle',
                'problemWhyPoints', 'problemWhatPoints', 'problemWhoPoints',
                'courseFocus1', 'courseName1', 'courseDesc1', 'courseIncludes1'
            ];

            jsonFields.forEach(field => {
                submitData.append(field, JSON.stringify(formData[field]));
            });

            if (modalMode === 'create') {
                await api.post('admin/diseases', submitData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.put(`/admin/diseases/${selectedDisease._id}`, submitData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            fetchDiseases();
            setShowModal(false);
        } catch (error) {
            console.error('Failed to save disease:', error);
            alert('Failed to save disease.');
        } finally {
            setLoading(false);
        }
    };

    const toggleDiseaseStatus = async (disease) => {
        const confirmMessage = disease.isActive
            ? 'Are you sure you want to deactivate this disease?'
            : 'Are you sure you want to activate this disease?';

        if (!window.confirm(confirmMessage)) return;

        try {
            // Since we don't have a dedicated toggle route, we'll patch it using PUT
            const submitData = new FormData();
            submitData.append('isActive', !disease.isActive);
            
            await api.put(`admin/diseases/${disease._id}`, submitData);
            fetchDiseases();
        } catch (error) {
            console.error('Failed to update status:', error);
            alert('Failed to update status');
        }
    };

    const deleteDisease = async (id) => {
        if(!window.confirm("Are you sure you want to completely delete this disease?")) return;
        try {
            await api.delete(`/admin/diseases/${id}`);
            fetchDiseases();
        } catch(error) {
            console.error(error);
            alert("Failed to delete disease");
        }
    }

    const columns = useMemo(() => [
        {
            header: 'Thumbnail',
            accessorKey: 'thumbnail',
            cell: ({ row }) => (
                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                    {row.original.thumbnail ? (
                        <img src={`${import.meta.env.VITE_API_URL}${row.original.thumbnail}`} alt="Thumbnail" className="w-full h-full object-cover" />
                    ) : (
                        <ImageIcon size={20} className="text-gray-400" />
                    )}
                </div>
            ),
        },
        {
            header: 'Name (EN)',
            accessorKey: 'name',
            cell: ({ row }) => (
                <span className="font-bold text-gray-900">{row.original.name?.en || '-'}</span>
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
            header: 'Status',
            accessorKey: 'isActive',
            cell: ({ row }) => {
                const isActive = row.original.isActive;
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
                const disease = row.original;
                const isActive = disease.isActive;

                return (
                    <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {hasPermission(user, 'diseases:update') && (
                            <>
                                <button
                                    onClick={() => handleOpenModal('edit', disease)}
                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                    title="Edit"
                                >
                                    <Settings2 size={18} />
                                </button>
                                <button
                                    onClick={() => toggleDiseaseStatus(disease)}
                                    className={`p-2 rounded-lg transition-all ${isActive
                                        ? 'text-orange-600 hover:bg-orange-50'
                                        : 'text-green-600 hover:bg-green-50'
                                        }`}
                                    title={isActive ? 'Deactivate' : 'Activate'}
                                >
                                    {isActive ? <Ban size={18} /> : <ToggleRight size={18} />}
                                </button>
                            </>
                        )}
                        {hasPermission(user, 'diseases:delete') && (
                            <button
                                onClick={() => deleteDisease(disease._id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                title="Delete"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                    </div>
                );
            },
        },
    ], []);

    const table = useReactTable({
        data: diseases,
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, columnId, filterValue) => {
            const value = filterValue.toLowerCase();
            return (row.original.name?.en || '').toLowerCase().includes(value);
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } },
    });

    const renderArrayInput = (field, label) => (
        <div className="space-y-3 mt-4 border border-gray-100 p-4 rounded-xl bg-white shadow-sm">
            <div className="flex justify-between items-center">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
                <button type="button" onClick={() => addArrayItem(field)} className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-md font-bold hover:bg-indigo-100">
                    + Add Point
                </button>
            </div>
            {formData[field].map((item, idx) => (
                <div key={idx} className="flex gap-2">
                    <input
                        type="text"
                        className="w-full px-4 py-2 bg-gray-50 rounded-xl outline-none text-sm"
                        value={item[activeLang] || ''}
                        onChange={(e) => handleArrayChange(field, idx, e.target.value)}
                        placeholder={`${label} point...`}
                    />
                    <button type="button" onClick={() => removeArrayItem(field, idx)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl">
                        <Trash2 size={16} />
                    </button>
                </div>
            ))}
        </div>
    );

    return (
        <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchDiseases}
                        className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {hasPermission(user, 'diseases:create') && (
                        <button
                            onClick={() => handleOpenModal('create')}
                            className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200"
                        >
                            <Plus size={18} strokeWidth={3} /> Create Disease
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
                            placeholder="Search diseases (EN)..."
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
                            {table.getRowModel().rows.map((row) => (
                                <tr key={row.id} className="group hover:bg-gray-50/50 transition-all">
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-10 py-6 whitespace-nowrap">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                        
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-4xl max-h-[90vh] bg-gray-50 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
                            
                            <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-white z-10 shadow-sm">
                                <h2 className="text-xl font-black text-gray-900 uppercase">
                                    {modalMode === 'create' ? 'New Disease' : 'Edit Disease'}
                                </h2>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-900"><XCircle size={24} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">

                                {/* Global Fields */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                    <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-widest border-b pb-2">Global Settings</h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Suggested Course Link</label>
                                            <select
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 focus:border-indigo-200 transition-all"
                                                value={formData.suggestedProgram}
                                                onChange={(e) => setFormData({ ...formData, suggestedProgram: e.target.value })}
                                            >
                                                <option value="">-- No Official Program Linked --</option>
                                                {programs.map(program => (
                                                    <option key={program._id} value={program._id}>
                                                        {program.name?.en || program.title?.en || program.name || "Untitled Program"}
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-[10px] text-gray-400 italic px-1">
                                                Linking a program will automatically sync its image and enrollment link.
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Client Review (YouTube URL)</label>
                                            <input
                                                type="text"
                                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 focus:border-indigo-200 transition-all"
                                                value={formData.ytLink}
                                                onChange={(e) => setFormData({ ...formData, ytLink: e.target.value })}
                                                placeholder="https://youtube.com/watch?v=..."
                                            />
                                        </div>

                                        {!formData.suggestedProgram && (
                                            <>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Manual Thumbnail (Optional)</label>
                                                    <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                                                        <div 
                                                            className="w-16 h-16 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-gray-200 cursor-pointer shadow-sm"
                                                            onClick={() => fileInputRef.current?.click()}
                                                        >
                                                            {thumbnailPreview ? (
                                                                <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <ImageIcon className="text-gray-300" />
                                                            )}
                                                        </div>
                                                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleThumbnailChange} />
                                                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[10px] bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-black uppercase tracking-widest hover:bg-indigo-100 transition-all">
                                                            Upload PNG/JPG
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Manual Course Link (URL)</label>
                                                    <input
                                                        type="text"
                                                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 focus:border-indigo-200 transition-all"
                                                        value={formData.courseLink1}
                                                        onChange={(e) => setFormData({ ...formData, courseLink1: e.target.value })}
                                                        placeholder="/programs/name-of-course"
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Language Tabs */}
                                <div className="flex space-x-2 bg-gray-200 p-1 rounded-xl w-fit mx-auto">
                                    {['en', 'hi', 'gu'].map((lang) => (
                                        <button
                                            key={lang}
                                            type="button"
                                            onClick={() => setActiveLang(lang)}
                                            className={`px-6 py-2 rounded-lg font-bold text-sm uppercase transition-all ${
                                                activeLang === lang ? 'bg-white text-indigo-600 shadow-md' : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                        >
                                            {lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Gujarati'}
                                        </button>
                                    ))}
                                </div>

                                {/* Language Specific Fields */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                                    <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-widest border-b pb-2">Content ({activeLang.toUpperCase()})</h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2 col-span-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase mt-2 block">Disease Name (Dropdown)</label>
                                            <input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none text-sm font-bold" value={formData.name[activeLang] || ''} onChange={(e) => handleLangChange('name', e.target.value)} required={activeLang === 'en'} placeholder="e.g. Blood Pressure" />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase mt-2 block">Hero Title</label>
                                            <input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none text-sm font-bold" value={formData.heroTitle[activeLang] || ''} onChange={(e) => handleLangChange('heroTitle', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase mt-2 block">Hero Description</label>
                                            <input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none text-sm font-bold" value={formData.heroDesc[activeLang] || ''} onChange={(e) => handleLangChange('heroDesc', e.target.value)} />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase mt-2 block">Problem Section Title</label>
                                            <input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none text-sm" value={formData.problemTitle[activeLang] || ''} onChange={(e) => handleLangChange('problemTitle', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase mt-2 block">Problem Subtitle</label>
                                            <input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none text-sm" value={formData.problemSubtitle[activeLang] || ''} onChange={(e) => handleLangChange('problemSubtitle', e.target.value)} />
                                        </div>
                                    </div>

                                    {/* Arrays */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                        {renderArrayInput('problemWhyPoints', 'Why It Happens')}
                                        {renderArrayInput('problemWhatPoints', 'What Happens')}
                                        {renderArrayInput('problemWhoPoints', 'Who Is Affected')}
                                    </div>

                                    {!formData.suggestedProgram && (
                                        <div className="bg-gray-50 p-4 rounded-xl space-y-4">
                                            <h4 className="text-xs font-bold uppercase text-gray-600">Suggested Program Settings</h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <input type="text" className="w-full px-4 py-2 bg-white rounded-xl outline-none text-sm" placeholder="Course Focus (e.g. Complete Reversal)" value={formData.courseFocus1[activeLang] || ''} onChange={(e) => handleLangChange('courseFocus1', e.target.value)} />
                                                <input type="text" className="w-full px-4 py-2 bg-white rounded-xl outline-none text-sm" placeholder="Course Name" value={formData.courseName1[activeLang] || ''} onChange={(e) => handleLangChange('courseName1', e.target.value)} />
                                                <div className="col-span-2">
                                                    <textarea className="w-full px-4 py-2 bg-white rounded-xl outline-none text-sm resize-none" rows="2" placeholder="Course Description..." value={formData.courseDesc1[activeLang] || ''} onChange={(e) => handleLangChange('courseDesc1', e.target.value)} />
                                                </div>
                                            </div>
                                            {renderArrayInput('courseIncludes1', 'Course Includes (Checkmarks)')}
                                        </div>
                                    )}

                                </div>
                            </form>

                            <div className="p-6 bg-white border-t border-gray-100 flex justify-end shrink-0 shadow-lg z-10">
                                <button type="submit" disabled={loading} onClick={handleSubmit} className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:bg-gray-800 transition-all flex items-center gap-2">
                                    {loading ? <RefreshCcw className="animate-spin" size={16} /> : null}
                                    {modalMode === 'create' ? 'Create Disease' : 'Save Changes'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDiseases;
