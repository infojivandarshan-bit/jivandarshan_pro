import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  RefreshCcw,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Image as ImageIcon,
  FileText,
  X,
  Trash2,
  GripVertical,
  ChefHat,
  ListChecks,
  Info,
  Settings2,
  UploadCloud
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";


const API_URL1 = import.meta.env.VITE_API_URL;

const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'hi', short: 'HI', label: 'हिन्दी' },
  { code: 'gu', short: 'GU', label: 'ગુજરાતી' },
];

const getImageUrl = (path) => {
  if (!path) return null;
  const token = localStorage.getItem('token');
  if (!token) return null;
  return `${API_URL1}${path}?token=${encodeURIComponent(token)}`;
};

const AuthImage = ({ srcPath, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(null);

  useEffect(() => {
    if (!srcPath) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch(`${API_URL1}${srcPath}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Image fetch failed');
        return res.blob();
      })
      .then(blob => {
        const url = URL.createObjectURL(blob);
        setImgSrc(url);
        return () => URL.revokeObjectURL(url);
      })
      .catch(() => setImgSrc('/fallback-placeholder.png'));
  }, [srcPath]);

  return imgSrc ? (
    <img src={imgSrc} alt={alt} className={className} />
  ) : (
    <ImageIcon size={20} className="text-gray-400" />
  );
};

const AnimatedToggle = ({ isActive, onToggle }) => (
  <button
    onClick={onToggle}
    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none ${
      isActive ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 hover:bg-gray-400'
    }`}
    aria-label={isActive ? 'Deactivate recipe' : 'Activate recipe'}
  >
    <motion.span
      className="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg"
      animate={{ x: isActive ? 24 : 4 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    />
  </button>
);

const getDisplayText = (value, lang) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    return value[lang] || value.en || value.gu || value.hi || '';
  }
  return String(value);
};

const LangTab = ({ lang, activeLang, onClick }) => (
  <button
    type="button"
    onClick={() => onClick(lang.code)}
    className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all min-w-[60px] ${
      activeLang === lang.code
        ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300'
        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
    }`}
  >
    {lang.short}
  </button>
);

/* ─── Section Card wrapper inside modal ─── */
const SectionCard = ({ icon: Icon, title, children, accent = false }) => (
  <div className={`rounded-2xl border ${accent ? 'border-indigo-100 bg-indigo-50/40' : 'border-gray-100 bg-gray-50/60'} overflow-hidden`}>
    <div className={`flex items-center gap-2.5 px-5 py-3.5 border-b ${accent ? 'border-indigo-100 bg-indigo-50' : 'border-gray-100 bg-white'}`}>
      <div className={`p-1.5 rounded-lg ${accent ? 'bg-indigo-100' : 'bg-gray-100'}`}>
        <Icon size={15} className={accent ? 'text-indigo-600' : 'text-gray-500'} strokeWidth={2.5} />
      </div>
      <span className="text-xs font-black uppercase tracking-widest text-gray-600">{title}</span>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const RecipeRow = ({ recipe, onToggleStatus, onEdit, activeLang }) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const [isToggling, setIsToggling] = useState(false);

const isActive = recipe.activeStatus === 'active';

 const handleToggle = async () => {
    if (isToggling) return;

    const newStatus = !isActive;
    const action = newStatus ? 'Activate' : 'Deactivate';
    const message = `${action} "${getDisplayText(recipe.title, activeLang)}"?`;

    if (!window.confirm(message)) return;

    setIsToggling(true);
    await onToggleStatus(recipe._id, newStatus);
    setIsToggling(false);
  };

  return (
    <>
      <tr className={`group hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50/50' : ''}`}>
        <td className="px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-100 flex items-center justify-center">
              <AuthImage srcPath={recipe.img} alt={getDisplayText(recipe.title, activeLang)} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-bold text-gray-900">{getDisplayText(recipe.title, activeLang)}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {getDisplayText(recipe.subtitle, activeLang) || 'No subtitle'}  {getDisplayText(recipe.language, activeLang) }
              </p>
            </div>
          </div>
        </td>
        <td className="px-6 py-5 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gray-600" />
            <span className="text-sm font-medium">{getDisplayText(recipe.duration, activeLang) || '—'}</span>
          </div>
        </td>
        <td className="px-6 py-5 whitespace-nowrap">
          <span className="text-sm font-medium">{getDisplayText(recipe.totalDays, activeLang) || '—'}</span>
        </td>
        <td className="px-6 py-5 whitespace-nowrap">
          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
            recipe.difficulty === 'Easy' ? 'bg-green-50 text-green-700' :
            recipe.difficulty === 'Medium' ? 'bg-yellow-50 text-yellow-700' :
            recipe.difficulty === 'Hard' ? 'bg-red-50 text-red-700' :
            'bg-gray-50 text-gray-600'
          }`}>
            {recipe.difficulty || '—'}
          </span>
        </td>
        <td className="px-6 py-5">
          <div className="flex items-center justify-center">
            <AnimatedToggle 
              isActive={isActive} 
              onToggle={hasPermission(user, 'recipes:update') ? handleToggle : () => {}} 
            />
          </div>
        </td>
        <td className="px-6 py-5 text-right">
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all text-gray-400 hover:text-gray-900">
              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {hasPermission(user, 'recipes:update') && (
              <button onClick={() => onEdit(recipe)} className="p-2 hover:bg-blue-50 rounded-lg border border-transparent hover:border-blue-200 transition-all text-gray-400 hover:text-blue-600">
                <Edit3 size={18} />
              </button>
            )}
          </div>
        </td>
      </tr>

      <AnimatePresence>
        {isExpanded && (
          <motion.tr
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35 }}
          >
            <td colSpan={6} className="px-6 py-6 bg-gray-50/30 border-b border-gray-100">
              <div className="space-y-6">
                {recipe.description && (
                  <div className="flex items-start gap-3">
                    <FileText size={16} className="text-gray-400 mt-1" />
                    <div className="flex-1">
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{getDisplayText(recipe.description, activeLang)}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Recipe Details</p>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Created</p>
                      <p className="text-sm font-medium">{format(new Date(recipe.createdAt), 'MMM dd, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Category</p>
                      <p className="text-sm font-medium">{getDisplayText(recipe.category, activeLang) || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Ingredients</p>
                      <p className="text-sm font-medium">{recipe.ingredients?.length || 0} items</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-black tracking-widest">Steps</p>
                      <p className="text-sm font-medium">{recipe.steps?.length || 0} steps</p>
                    </div>
                  </div>
                </div>
              </div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </>
  );
};

/* ══════════════════════════════════════════
   RECIPE FORM MODAL  — redesigned
══════════════════════════════════════════ */
const RecipeFormModal = ({ isOpen, onClose, recipeToEdit, onSuccess, activeLang, setActiveLang }) => {
  const isEdit = !!recipeToEdit;

  const emptyForm = {
    title: { en: '', hi: '', gu: '' },
    subtitle: { en: '', hi: '', gu: '' },
    description: { en: '', hi: '', gu: '' },
    category: { en: '', hi: '', gu: '' },
    language: 'Gujarati',
    duration: { en: '', hi: '', gu: '' },
    totalDays: { en: '', hi: '', gu: '' },
    difficulty: 'Easy',
    date: '',
    ingredients: [],
    steps: [],
    img: null,
    imgPreview: null
  };

  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && recipeToEdit) {
      setFormData({
        title: recipeToEdit.title || { en: '', hi: '', gu: '' },
        subtitle: recipeToEdit.subtitle || { en: '', hi: '', gu: '' },
        description: recipeToEdit.description || { en: '', hi: '', gu: '' },
        category: recipeToEdit.category || { en: '', hi: '', gu: '' },
        language: recipeToEdit.language || 'Gujarati',
        duration: recipeToEdit.duration || { en: '', hi: '', gu: '' },
        totalDays: recipeToEdit.totalDays || { en: '', hi: '', gu: '' },
        difficulty: recipeToEdit.difficulty || 'Easy',
        date: recipeToEdit.date ? recipeToEdit.date.split('T')[0] : '',
        ingredients: recipeToEdit.ingredients || [],
        steps: recipeToEdit.steps || [],
        img: null,
        imgPreview: getImageUrl(recipeToEdit.img)
      });
    } else if (isOpen) {
      setFormData(emptyForm);
    }
  }, [isEdit, recipeToEdit, isOpen]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, img: file, imgPreview: URL.createObjectURL(file) }));
    }
  };

  const addItem = (field) => {
    setFormData(prev => ({ ...prev, [field]: [...(prev[field] || []), { en: '', hi: '', gu: '' }] }));
  };

  const removeItem = (field, index) => {
    setFormData(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const updateItem = (field, index, value) => {
    setFormData(prev => {
      const arr = [...(prev[field] || [])];
      arr[index] = { ...arr[index], [activeLang]: value };
      return { ...prev, [field]: arr };
    });
  };

  const setField = (field, lang, value) => {
    setFormData(prev => ({ ...prev, [field]: { ...prev[field], [lang]: value } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();

    ['title', 'subtitle', 'description', 'category', 'duration', 'totalDays'].forEach(field => {
      LANGUAGES.forEach(({ code }) => {
        const val = formData[field]?.[code]?.trim();
        if (val) data.append(`${field}[${code}]`, val);
      });
    });

    data.append('language', formData.language);
    data.append('difficulty', formData.difficulty);
    if (formData.date) data.append('date', formData.date);

    formData.ingredients?.forEach((ing, i) => {
      LANGUAGES.forEach(({ code }) => {
        const val = ing[code]?.trim();
        if (val) data.append(`ingredients[${i}][${code}]`, val);
      });
    });

    formData.steps?.forEach((step, i) => {
      LANGUAGES.forEach(({ code }) => {
        const val = step[code]?.trim();
        if (val) data.append(`steps[${i}][${code}]`, val);
      });
    });

    if (formData.img) data.append('img', formData.img);

    try {
      const url = isEdit
        ? `${API_URL1}/api/v1/admin/recipes/${recipeToEdit._id}`
        : `${API_URL1}/api/v1/admin/recipes`;

      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: data
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Save failed');
      }

      alert(isEdit ? 'Recipe updated!' : 'Recipe created!');
      onSuccess();
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to save recipe');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentLangLabel = LANGUAGES.find(l => l.code === activeLang)?.label;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 24 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-6 overflow-hidden"
      >

        {/* ── Modal Header ── */}
        <div className="sticky top-0 bg-white z-10 border-b border-gray-100">
          <div className="flex items-center justify-between px-8 py-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gray-900 rounded-xl">
                <ChefHat size={18} className="text-white" />
              </div>
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight text-gray-900">
                  {isEdit ? 'Edit Recipe' : 'New Recipe'}
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  {isEdit ? `Editing · ${getDisplayText(recipeToEdit?.title, 'en') || 'Untitled'}` : 'Fill in the details below'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Language switcher inside header */}
              <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setActiveLang(lang.code)}
                    className={`px-4 py-1.5 text-xs font-black rounded-lg transition-all uppercase tracking-wider ${
                      activeLang === lang.code
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {lang.short}
                  </button>
                ))}
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-400 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-8 py-7 space-y-6">

            {/* ── 1. IMAGE + BASIC INFO ── */}
            <SectionCard icon={Info} title="Basic Info">
              <div className="flex gap-6">

                {/* Image upload */}
                <div className="flex-shrink-0">
                  <label className="cursor-pointer group block">
                    <div className={`w-28 h-28 rounded-2xl overflow-hidden flex flex-col items-center justify-center transition-all border-2 border-dashed ${
                      formData.imgPreview
                        ? 'border-transparent'
                        : 'border-gray-200 group-hover:border-indigo-400 bg-gray-50 group-hover:bg-indigo-50/40'
                    }`}>
                      {formData.imgPreview ? (
                        <div className="relative w-full h-full">
                          <img src={formData.imgPreview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                            <UploadCloud size={22} className="text-white" />
                          </div>
                        </div>
                      ) : (
                        <>
                          <UploadCloud size={22} className="text-gray-300 group-hover:text-indigo-400 transition-colors mb-1" />
                          <span className="text-[10px] font-bold text-gray-400 group-hover:text-indigo-500 uppercase tracking-widest">Upload</span>
                        </>
                      )}
                    </div>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                  <p className="text-[10px] text-gray-400 text-center mt-1.5 font-medium">Recipe Image</p>
                </div>

                {/* Title + Subtitle + Description */}
                <div className="flex-1 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                        Title <span className="text-red-400">*</span>
                      </label>
                      <input
                        required
                        value={formData.title[activeLang] || ''}
                        onChange={e => setField('title', activeLang, e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                        placeholder={`Title · ${currentLangLabel}`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Subtitle</label>
                      <input
                        value={formData.subtitle[activeLang] || ''}
                        onChange={e => setField('subtitle', activeLang, e.target.value)}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                        placeholder={`Subtitle · ${currentLangLabel}`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Description</label>
                    <textarea
                      rows={3}
                      value={formData.description[activeLang] || ''}
                      onChange={e => setField('description', activeLang, e.target.value)}
                      className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-none text-sm font-medium placeholder-gray-300"
                      placeholder={`Description · ${currentLangLabel}`}
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* ── 2. RECIPE SETTINGS ── */}
            <SectionCard icon={Settings2} title="Recipe Settings">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Category</label>
                  <input
                    value={formData.category[activeLang] || ''}
                    onChange={e => setField('category', activeLang, e.target.value)}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                    placeholder="Category"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Duration</label>
                  <input
                    value={formData.duration[activeLang] || ''}
                    onChange={e => setField('duration', activeLang, e.target.value)}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                    placeholder="e.g. 10 min"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Total Days</label>
                  <input
                    value={formData.totalDays[activeLang] || ''}
                    onChange={e => setField('totalDays', activeLang, e.target.value)}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                    placeholder="e.g. 1 Day"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                    className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                {/* Difficulty Pills */}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Difficulty</label>
                  <div className="flex gap-2">
                    {['Easy', 'Medium', 'Hard'].map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, difficulty: d }))}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                          formData.difficulty === d
                            ? d === 'Easy' ? 'bg-green-500 border-green-500 text-white shadow-sm shadow-green-200'
                              : d === 'Medium' ? 'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-200'
                              : 'bg-red-500 border-red-500 text-white shadow-sm shadow-red-200'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language Pills */}
                {/* <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Language</label>
                  <div className="flex gap-2">
                    {['Gujarati', 'English', 'Hindi'].map(l => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, language: l }))}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                          formData.language === l
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-200'
                            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {l.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div> */}
              </div>
            </SectionCard>

            {/* ── 3. INGREDIENTS ── */}
            <SectionCard icon={ListChecks} title={`Ingredients (${formData.ingredients?.length || 0})`} accent>
              <div className="space-y-2.5">
                {formData.ingredients?.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4 italic">No ingredients added yet</p>
                )}
                {formData.ingredients?.map((ing, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2.5 group"
                  >
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                      <GripVertical size={12} />
                    </div>
                    <span className="flex-shrink-0 w-6 text-xs font-black text-gray-400 text-right">{idx + 1}.</span>
                    <input
                      value={ing[activeLang] || ''}
                      onChange={e => updateItem('ingredients', idx, e.target.value)}
                      placeholder={`Ingredient in ${currentLangLabel}`}
                      className="flex-1 px-4 py-2.5 bg-white rounded-xl border border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition text-sm font-medium placeholder-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('ingredients', idx)}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                ))}

                <button
                  type="button"
                  onClick={() => addItem('ingredients')}
                  className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-indigo-200 text-indigo-500 hover:border-indigo-400 hover:bg-indigo-50/50 transition text-xs font-black uppercase tracking-wider"
                >
                  <Plus size={14} strokeWidth={3} />
                  Add Ingredient
                </button>
              </div>
            </SectionCard>

            {/* ── 4. STEPS ── */}
            <SectionCard icon={ChefHat} title={`Steps (${formData.steps?.length || 0})`}>
              <div className="space-y-3">
                {formData.steps?.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4 italic">No steps added yet</p>
                )}
                {formData.steps?.map((step, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex gap-3 group"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-900 text-white rounded-xl flex items-center justify-center font-black text-sm mt-1">
                      {idx + 1}
                    </div>
                    <div className="flex-1 relative">
                      <textarea
                        rows={2}
                        value={step[activeLang] || ''}
                        onChange={e => updateItem('steps', idx, e.target.value)}
                        placeholder={`Step description · ${currentLangLabel}`}
                        className="w-full px-4 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-none text-sm font-medium placeholder-gray-300 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => removeItem('steps', idx)}
                        className="absolute top-3 right-3 p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}

                <button
                  type="button"
                  onClick={() => addItem('steps')}
                  className="w-full mt-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-gray-200 text-gray-400 hover:border-gray-400 hover:bg-gray-50 transition text-xs font-black uppercase tracking-wider"
                >
                  <Plus size={14} strokeWidth={3} />
                  Add Step
                </button>
              </div>
            </SectionCard>

          </div>

          {/* ── Sticky Footer ── */}
          <div className="sticky bottom-0 bg-white border-t border-gray-100 px-8 py-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400 font-medium">
                {isEdit ? '✏️ Editing existing recipe' : '🆕 Creating new recipe'} · Currently editing <span className="font-bold text-indigo-600">{currentLangLabel}</span>
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-100 text-gray-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-gray-800 transition disabled:opacity-60 shadow-lg flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      Saving...
                    </>
                  ) : isEdit ? '✓ Update Recipe' : '+ Create Recipe'}
                </button>
              </div>
            </div>
          </div>

        </form>
      </motion.div>
    </div>
  );
};

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
const AdminRecipes = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recipeToEdit, setRecipeToEdit] = useState(null);
  const [activeLang, setActiveLang] = useState('en');

  const API_URL = `${API_URL1}/api/v1/admin/recipes`;

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  });

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}?includeInactive=true`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error('Failed to fetch recipes');
      const result = await res.json();
      setRecipes(result.data?.recipes || result.data || result || []);
    } catch (err) {
      alert('Failed to load recipes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecipes(); }, []);

 const handleToggleStatus = async (id, shouldBeActive) => {
  try {
    const url = shouldBeActive
      ? `${API_URL}/${id}/restore`
      : `${API_URL}/${id}`;

    const method = shouldBeActive ? 'PATCH' : 'DELETE';

    const res = await fetch(url, {
      method,
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));

      // Handle "already in desired state" gracefully
      if (
        (shouldBeActive  && errData.message === "Recipe already active") ||
        (!shouldBeActive && errData.message === "Recipe already inactive")
      ) {
        // No need to alert — just refresh to be sure UI is in sync
        fetchRecipes();
        return; // silent success (state didn't need to change)
      }

      // Real error
      throw new Error(errData.message || 'Status change failed');
    }

    // Success
    alert(shouldBeActive ? 'Recipe activated!' : 'Recipe deactivated!');
    fetchRecipes();

  } catch (err) {
    console.error('Toggle status error:', err);
    alert('Failed to change status: ' + err.message);
  }
};

  const handleEdit = (recipe) => { setRecipeToEdit(recipe); setIsModalOpen(true); };
  const handleSuccess = () => { fetchRecipes(); setIsModalOpen(false); setRecipeToEdit(null); };

  const filteredRecipes = recipes.filter(r => {
    const term = searchTerm.toLowerCase();
    const matches = (value) => {
      const text = getDisplayText(value, activeLang);
      return typeof text === 'string' && text.toLowerCase().includes(term);
    };
    return (
      matches(r.title) || matches(r.subtitle) || matches(r.category) ||
      matches(r.description) ||
      (Array.isArray(r.ingredients) && r.ingredients.some(matches)) ||
      (Array.isArray(r.steps) && r.steps.some(matches))
    );
  });

  return (
    <div className="space-y-8 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-gray-200">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Recipe Management</h1>
          <p className="text-gray-600">Create, edit & manage all recipes (active + inactive)</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-200">
            {LANGUAGES.map(lang => (
              <LangTab key={lang.code} lang={lang} activeLang={activeLang} onClick={setActiveLang} />
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={fetchRecipes} disabled={loading} className="p-3 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition disabled:opacity-50 shadow-sm" title="Refresh">
              <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
            {hasPermission(user, 'recipes:create') && (
              <button
                onClick={() => { setRecipeToEdit(null); setIsModalOpen(true); }}
                className="flex items-center gap-2 px-7 py-3.5 bg-gray-900 text-white rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg"
              >
                <Plus size={18} strokeWidth={3} /> Add Recipe
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search title, subtitle, category, ingredients, steps..."
            className="w-full pl-14 pr-5 py-3.5 bg-gray-50 border border-transparent focus:bg-white focus:border-indigo-300 rounded-2xl outline-none text-sm transition"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest">Recipe</th>
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest">Duration</th>
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest">Total Days</th>
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest">Difficulty</th>
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest text-center">Active</th>
                <th className="px-6 py-5 text-xs font-black text-gray-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-10">
                      <div className="h-14 bg-gray-200 rounded-xl" />
                    </td>
                  </tr>
                ))
              ) : filteredRecipes.length > 0 ? (
                filteredRecipes.map(recipe => (
                  <RecipeRow key={recipe._id} recipe={recipe} onToggleStatus={handleToggleStatus} onEdit={handleEdit} activeLang={activeLang} />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-500 font-medium">No recipes found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <RecipeFormModal
            isOpen={isModalOpen}
            onClose={() => { setIsModalOpen(false); setRecipeToEdit(null); }}
            recipeToEdit={recipeToEdit}
            onSuccess={handleSuccess}
            activeLang={activeLang}
            setActiveLang={setActiveLang}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminRecipes;  