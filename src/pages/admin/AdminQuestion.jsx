import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Trash2, Edit2, Loader2,
  FileText, BarChart3, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";


const BASE_URL = import.meta.env.VITE_API_URL

const API_BASE_URL = `${BASE_URL}/api/v1/admin/question`;;

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json',
  },
});

/* ─── reusable bits ─────────────────────────────── */
const DiffBadge = ({ diff }) => {
  const map = {
    Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200',
    Hard: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${map[diff] || 'bg-gray-100 text-gray-500 border-gray-200'}`}>
      {diff || '—'}
    </span>
  );
};

const SectionLabel = ({ children }) => (
  <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">{children}</p>
);

const inputCls =
  'w-full px-4 py-3 bg-white rounded-xl border border-gray-200 outline-none font-semibold text-sm text-gray-800 placeholder:text-gray-300 focus:border-gray-800 focus:ring-2 focus:ring-gray-100 transition-all resize-none';

const langMeta = [
  { lang: 'en', flag: '🇬🇧', label: 'English' },
  { lang: 'hi', flag: '🇮🇳', label: 'Hindi' },
  { lang: 'gu', flag: '🇮🇳', label: 'Gujarati' },
];

/* ═══════════════════════════════════════════════════ */
const AdminQuestion = ({ language, t }) => {
  const { user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [displayLang, setDisplayLang] = useState(language || 'en');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    questionText: { en: '', hi: '', gu: '' },
    options: [
      { text: { en: '', hi: '', gu: '' }, isCorrect: false },
      { text: { en: '', hi: '', gu: '' }, isCorrect: false },
    ],
    marks: 2,
    difficulty: 'Easy',
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => { fetchQuestions(); }, [displayLang]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${API_BASE_URL}?lang=${displayLang}`, getConfig());
      setQuestions(res.data.data || res.data.questions || []);
    } catch (err) {
      setError('Failed to load questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setIsEditMode(true);
    setEditingId(q._id);
    setForm({
      questionText: { ...q.questionText },
      options: q.options.map(opt => ({ text: { ...opt.text }, isCorrect: opt.isCorrect })),
      marks: q.marks,
      difficulty: q.difficulty || 'Easy',
    });
    setModalOpen(true);
  };

  const addOption = () => {
    if (form.options.length >= 8) return alert('Maximum 8 options allowed.');
    setForm(prev => ({
      ...prev,
      options: [...prev.options, { text: { en: '', hi: '', gu: '' }, isCorrect: false }],
    }));
  };

  const removeOption = (index) => {
    if (form.options.length <= 2) return alert('Minimum 2 options required.');
    setForm(prev => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }));
  };

  const handleChange = (e, field, lang = null, optIndex = null) => {
    const { value, checked } = e.target;
    setForm(prev => {
      const updated = { ...prev };
      if (field === 'questionText') updated.questionText = { ...prev.questionText, [lang]: value };
      else if (field === 'optionText' && optIndex !== null) {
        updated.options = prev.options.map((opt, i) =>
          i === optIndex ? { ...opt, text: { ...opt.text, [lang]: value } } : opt
        );
      } else if (field === 'isCorrect' && optIndex !== null) {
        updated.options = prev.options.map((opt, i) => ({ ...opt, isCorrect: i === optIndex ? checked : false }));
      } else if (field === 'marks') {
        updated.marks = Number(value) || 1;
      } else if (field === 'difficulty') {
        updated.difficulty = value;
      }
      return updated;
    });
  };

  const validateForm = () => {
    const correctCount = form.options.filter(o => o.isCorrect).length;
    if (correctCount !== 1) return 'Exactly one option must be marked as correct.';
    if (form.options.length < 2 || form.options.length > 8) return 'Options must be between 2 and 8.';
    if (!form.questionText.en.trim() || !form.questionText.hi.trim() || !form.questionText.gu.trim())
      return 'Question text is required in all three languages.';
    if (!form.options.every(opt => opt.text.en.trim() && opt.text.hi.trim() && opt.text.gu.trim()))
      return 'All options must be filled in all three languages.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) return alert(err);
    try {
      setLoading(true);
      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/${editingId}`, form, getConfig());
        alert('Question updated successfully!');
      } else {
        await axios.post(API_BASE_URL, form, getConfig());
        alert('Question created successfully!');
      }
      setModalOpen(false);
      fetchQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/${id}`, getConfig());
      alert('Question deleted successfully!');
      fetchQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete question');
    } finally {
      setLoading(false);
    }
  };

  /* ─── render ──────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="px-6 py-8 max-w-[1600px] mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Admin Panel</p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Questions</h1>
          </div>

          <div className="flex items-center gap-3">
            {/* question count */}
            <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl">
              <FileText size={15} className="text-indigo-500" />
              <span className="text-sm font-black text-indigo-700">{questions.length} Questions</span>
            </div>

            {/* lang switcher */}
            <select
              value={displayLang}
              onChange={(e) => setDisplayLang(e.target.value)}
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-bold text-gray-700 outline-none focus:border-gray-800 transition cursor-pointer"
            >
              <option value="en">🇬🇧 English</option>
              <option value="hi">🇮🇳 हिन्दी</option>
              <option value="gu">🇮🇳 ગુજરાતી</option>
            </select>

            {hasPermission(user, 'questions:create') && (
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={openAddModal}
                className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-gray-900/15 hover:bg-gray-800 transition-colors"
              >
                <Plus size={18} strokeWidth={3} />
                Add Question
              </motion.button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm font-medium flex items-center gap-2">
            <AlertCircle size={15} /> {error}
          </motion.div>
        )}

        {/* Loading */}
        {loading && !modalOpen ? (
          <div className="flex justify-center items-center py-32">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-gray-300" size={40} />
              <p className="text-sm text-gray-400 font-medium">Loading questions...</p>
            </div>
          </div>
        ) : !error && questions.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-20 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-gray-300" />
            </div>
            <p className="text-xl font-black text-gray-700 mb-1.5">No questions yet</p>
            <p className="text-gray-400 text-sm">Click "Add Question" to create your first question</p>
          </div>
        ) : (
          /* Question Cards Grid */
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {questions.map((q, idx) => {
              const hasCorrect = q.options?.some(o => o.isCorrect);
              return (
                <motion.div
                  key={q._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden"
                >
                  {/* card top accent */}
                  <div className={`h-1 w-full ${q.difficulty === 'Easy' ? 'bg-emerald-400' : q.difficulty === 'Medium' ? 'bg-amber-400' : 'bg-red-400'}`} />

                  <div className="p-5">
                    {/* question text + actions */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <p className="font-bold text-gray-900 text-sm leading-snug line-clamp-3 flex-1">
                       {typeof q.questionText === "string"
  ? q.questionText
  : q.questionText?.[displayLang] || q.questionText?.en || "—"}
                      </p>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        {hasPermission(user, 'questions:update') && (
                          <motion.button
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}
                            onClick={() => openEditModal(q)}
                            className="w-8 h-8 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl flex items-center justify-center transition"
                          >
                            <Edit2 size={14} />
                          </motion.button>
                        )}
                        {hasPermission(user, 'questions:delete') && (
                          <motion.button
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}
                            onClick={() => handleDelete(q._id)}
                            className="w-8 h-8 bg-red-50 text-red-400 hover:bg-red-100 rounded-xl flex items-center justify-center transition"
                          >
                            <Trash2 size={14} />
                          </motion.button>
                        )}
                      </div>
                    </div>

                    {/* options preview */}
                    {q.options?.length > 0 && (
                      <ul className="space-y-1.5 mb-4">
                        {q.options.map((opt, i) => (
                          <li key={i}
                            className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl font-medium ${opt.isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-gray-50 text-gray-500'}`}
                          >
                            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 text-[9px] font-bold ${opt.isCorrect ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200'}`}>
                              {opt.isCorrect ? '✓' : ''}
                            </span>
                            <span className="line-clamp-1">
                             {typeof opt.text === "string"
  ? opt.text
  : opt.text?.[displayLang] || opt.text?.en || "—"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* footer meta */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                      <div className="flex items-center gap-2">
                        <DiffBadge diff={q.difficulty} />
                        <span className="flex items-center gap-1 text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
                          <BarChart3 size={10} /> {q.marks || 1} mark{(q.marks || 1) !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className={`flex items-center gap-1 text-xs font-semibold ${hasCorrect ? 'text-emerald-600' : 'text-red-500'}`}>
                        {hasCorrect
                          ? <><CheckCircle2 size={13} /> {q.options?.length} options</>
                          : <><AlertCircle size={13} /> No answer!</>
                        }
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ════════════════ MODAL ════════════════ */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-gray-900/20 max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center shadow-lg shadow-gray-900/20">
                    {isEditMode ? <Edit2 size={18} className="text-white" /> : <Plus size={20} className="text-white" strokeWidth={3} />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">
                      {isEditMode ? 'Editing' : 'Creating'}
                    </p>
                    <h2 className="text-xl font-black text-gray-900 tracking-tight leading-none">
                      {isEditMode ? 'Edit Question' : 'New Question'}
                    </h2>
                  </div>
                </div>
                <button onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 transition flex items-center justify-center text-gray-400 hover:text-gray-700">
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                <div className="px-8 py-7 space-y-8">

                  {/* Question Text — 3 cols */}
                  <div>
                    <SectionLabel>Question Text *</SectionLabel>
                    <div className="grid grid-cols-3 gap-3">
                      {langMeta.map(({ lang, flag, label }) => (
                        <div key={lang}>
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1.5">
                            {flag} {label}
                          </label>
                          <textarea
                            value={form.questionText[lang]}
                            onChange={(e) => handleChange(e, 'questionText', lang)}
                            required rows={4}
                            placeholder={`Question in ${label}`}
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Options */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <SectionLabel>Answer Options</SectionLabel>
                        <p className="text-xs text-gray-400 -mt-1">Select the radio button next to the correct answer</p>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        onClick={addOption}
                        disabled={form.options.length >= 8}
                        className="flex items-center gap-1.5 px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-indigo-100 disabled:opacity-40 transition"
                      >
                        <Plus size={14} strokeWidth={3} /> Add Option
                      </motion.button>
                    </div>

                    <div className="space-y-3">
                      {form.options.map((opt, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-4 rounded-2xl border transition-all ${opt.isCorrect ? 'border-emerald-300 bg-emerald-50/40' : 'border-gray-200 bg-gray-50/40'}`}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            {/* radio */}
                            <button
                              type="button"
                              onClick={() => handleChange({ target: { checked: true } }, 'isCorrect', null, idx)}
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${opt.isCorrect ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300 hover:border-emerald-400'}`}
                            >
                              {opt.isCorrect && <span className="text-white text-[9px] font-bold">✓</span>}
                            </button>
                            <span className={`text-xs font-black uppercase tracking-wider ${opt.isCorrect ? 'text-emerald-700' : 'text-gray-400'}`}>
                              Option {idx + 1} {opt.isCorrect && '— Correct Answer'}
                            </span>
                            {form.options.length > 2 && (
                              <button type="button" onClick={() => removeOption(idx)}
                                className="ml-auto w-7 h-7 bg-red-50 text-red-400 hover:bg-red-100 rounded-lg flex items-center justify-center transition">
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            {langMeta.map(({ lang, flag, label }) => (
                              <div key={lang}>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">
                                  {flag} {label}
                                </label>
                                <input
                                  value={opt.text[lang]}
                                  onChange={(e) => handleChange(e, 'optionText', lang, idx)}
                                  required
                                  placeholder={label}
                                  className={`${inputCls} ${opt.isCorrect ? 'border-emerald-200 focus:border-emerald-500' : ''}`}
                                />
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <p className="text-xs text-gray-400 mt-2 font-medium">
                      {form.options.length} / 8 options · minimum 2 required
                    </p>
                  </div>

                  {/* Marks + Difficulty */}
                  <div className="grid grid-cols-2 gap-4 max-w-sm">
                    <div>
                      <SectionLabel>Marks *</SectionLabel>
                      <input
                        type="number" min="1"
                        value={form.marks}
                        onChange={(e) => handleChange(e, 'marks')}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <SectionLabel>Difficulty</SectionLabel>
                      <select
                        value={form.difficulty}
                        onChange={(e) => handleChange(e, 'difficulty')}
                        className={inputCls}
                      >
                        <option value="Easy">🟢 Easy</option>
                        <option value="Medium">🟡 Medium</option>
                        <option value="Hard">🔴 Hard</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    {isEditMode ? 'Changes will update the existing question' : 'All * fields are required'}
                  </p>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setModalOpen(false)}
                      className="px-6 py-3 border border-gray-200 rounded-xl font-black text-sm text-gray-500 hover:bg-gray-100 transition">
                      Cancel
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-gray-900 text-white rounded-xl font-black text-sm shadow-lg shadow-gray-900/15 hover:bg-gray-800 disabled:opacity-50 transition-colors flex items-center gap-2"
                    >
                      {loading && <Loader2 size={14} className="animate-spin" />}
                      {loading ? 'Saving...' : isEditMode ? 'Update Question' : 'Create Question'}
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminQuestion;