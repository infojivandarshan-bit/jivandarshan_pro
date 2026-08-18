import React, { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  X,
  Loader2,
  BookOpen,
  Clock,
  Calendar,
  GraduationCap,
  FileText,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  Users,
  Search,
  UserCheck,
  UserMinus,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";


const BASE_URL = import.meta.env.VITE_API_URL

const API_BASE = `${BASE_URL}/api/v1/admin`;
const API_BASE_URL = `${API_BASE}/exams`;
const COURSES_API_URL = `${API_BASE}/courses/all`;
const QUESTIONS_API_URL = `${API_BASE}/question`;

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  },
});

/* ─── Helpers ──────────────────────────────────────────────────────── */
const DiffBadge = ({ diff }) => {
  if (!diff) return null;
  const map = {
    Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Hard: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
        map[diff] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {diff}
    </span>
  );
};

const StatusBadge = ({ isPublished }) => (
  <span
    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
      isPublished
        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
        : "bg-amber-50 text-amber-700 border border-amber-200"
    }`}
  >
    {isPublished ? (
      <>
        <CheckCircle2 size={12} /> Published
      </>
    ) : (
      <>
        <CircleDashed size={12} /> Draft
      </>
    )}
  </span>
);

const SectionLabel = ({ children }) => (
  <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">{children}</p>
);

const Field = ({ label, children }) => (
  <div className="space-y-1.5">
    <SectionLabel>{label}</SectionLabel>
    {children}
  </div>
);

const inputCls =
  "w-full px-5 py-3.5 bg-white rounded-xl border border-gray-200 outline-none font-semibold text-sm text-gray-800 placeholder:text-gray-300 focus:border-gray-800 focus:ring-2 focus:ring-gray-100 transition-all";

/* ════════════════════════════════════════════════════════════════════════ */
const AdminExams = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();

  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState(null);

  // Student assignment
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedExamForAssign, setSelectedExamForAssign] = useState(null);
  const [allCustomers, setAllCustomers] = useState([]);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [assignSearch, setAssignSearch] = useState("");
  const [assignSaving, setAssignSaving] = useState(false);

  // Question assignment
  const [assignQuestionModalOpen, setAssignQuestionModalOpen] = useState(false);
  const [selectedExamForQuestions, setSelectedExamForQuestions] = useState(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [questionSearch, setQuestionSearch] = useState("");
  const [assignQuestionSaving, setAssignQuestionSaving] = useState(false);

  const emptyForm = {
    title: { en: "", hi: "", gu: "" },
    description: { en: "", hi: "", gu: "" },
    course: "",
    questions: [],
    startDate: "",
    endDate: "",
    maxAttempts: "1",
  };

  const getWindowMinutes = (startDate, endDate) => {
    if (!startDate || !endDate) return null;
    const s = new Date(startDate).getTime();
    const e = new Date(endDate).getTime();
    if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return null;
    return Math.ceil((e - s) / 60000);
  };

  const [formData, setFormData] = useState(emptyForm);
  const [expandedExamId, setExpandedExamId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [error, setError] = useState(null);

  const avatarColors = [
    "bg-violet-100 text-violet-700",
    "bg-indigo-100 text-indigo-700",
    "bg-blue-100 text-blue-700",
    "bg-cyan-100 text-cyan-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
  ];

  // Helper to safely display question text (handles both string and object)
  const getQuestionText = (q) => {
    if (!q?.questionText) return "—";
    if (typeof q.questionText === "string") return q.questionText;
    return q.questionText?.[language] || q.questionText?.en || "No text";
  };

  const getCourseTitle = (course) => {
  if (!course?.title) return "Untitled Course";
  
  // If title is already a string (current backend behavior)
  if (typeof course.title === "string") {
    return course.title;
  }
  
  // If title is object {en, hi, gu} (future multilingual)
  return course.title?.[language] || course.title?.en || "Untitled Course";
};

  useEffect(() => {
    fetchExams();
    fetchCourses();
    fetchAllQuestions();
    fetchCustomers();
  }, []);

 const fetchExams = async () => {
  setLoading(true);
  try {
    const res = await axios.get(API_BASE_URL, getConfig());
    const fetchedExams = res.data.data || [];
    setExams(fetchedExams);
    
    // Debug: dekh lo course ka real data kya aa raha hai
    fetchedExams.forEach((exam, index) => {
  if (exam.course) {
    console.log(`Exam ${index + 1} course:`, {
      id: exam.course?._id,
      titleRaw: exam.course?.title,
      titleType: typeof exam.course?.title,
      titleValue: exam.course?.title
    });
  } else {
    console.log(`Exam ${index + 1}: No course assigned`);
  }
});
    
    setError(null);
  } catch (err) {
    setError(err.response?.data?.message || "Failed to load exams");
  } finally {
    setLoading(false);
  }
};

  const fetchCourses = async () => {
    setCoursesLoading(true);
    try {
      const res = await axios.get(COURSES_API_URL, getConfig());
      setCourses(res.data.data || res.data || []);
    } catch (err) {
      console.error("Courses fetch failed", err);
    } finally {
      setCoursesLoading(false);
    }
  };

  const fetchAllQuestions = async () => {
    setQuestionsLoading(true);
    try {
      const res = await axios.get(QUESTIONS_API_URL, getConfig());
      setAllQuestions(res.data.data || res.data || []);
      console.log("Fetched questions:", res.data.data || res.data);
    } catch (err) {
      console.error("Questions fetch failed", err);
    } finally {
      setQuestionsLoading(false);
    }
  };

  const fetchCustomers = async () => {
    setCustomersLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/customers`, getConfig());
      setAllCustomers(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Customers fetch failed:", err);
    } finally {
      setCustomersLoading(false);
    }
  };

  // ── Student Assignment ──────────────────────────────────────────────
  const openAssignModal = (exam) => {
    setSelectedExamForAssign(exam);
    const alreadyAssigned = exam.allowedStudents || [];
    setSelectedCustomerIds(
      alreadyAssigned.map((id) => (typeof id === "object" ? id._id : id))
    );
    setAssignSearch("");
    setAssignModalOpen(true);
  };

  // ── Question Assignment ─────────────────────────────────────────────
  const openAssignQuestionsModal = (exam) => {
    setSelectedExamForQuestions(exam);
    const alreadyAssigned = exam.questions || [];
    setSelectedQuestionIds(
      alreadyAssigned.map((q) => (typeof q === "object" ? q._id : q))
    );
    setQuestionSearch("");
    setAssignQuestionModalOpen(true);
  };

  const getQuestionsForExam = (exam) => {
    if (!exam?.questions?.length) return [];
    return exam.questions
      .map((q) => (typeof q === "object" ? q : allQuestions.find((a) => a._id === q)))
      .filter(Boolean);
  };

  const toggleExpand = (id) => setExpandedExamId((p) => (p === id ? null : id));

  const openCreateModal = () => {
    setFormData(emptyForm);
    setIsEditing(false);
    setSelectedExamId(null);
    setModalOpen(true);
    setError(null);
  };

  const openEditModal = async (id) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/${id}`, getConfig());
      const exam = res.data.data || {};
      setFormData({
        title: exam.title || { en: "", hi: "", gu: "" },
        description: exam.description || { en: "", hi: "", gu: "" },
        course: exam.course?._id || exam.course || "",
        questions: exam.questions?.map((q) => (typeof q === "object" ? q._id : q)) || [],
        startDate: exam.startDate ? new Date(exam.startDate).toISOString().slice(0, 16) : "",
        endDate: exam.endDate ? new Date(exam.endDate).toISOString().slice(0, 16) : "",
        maxAttempts: exam.maxAttempts || "1",
      });
      setIsEditing(true);
      setSelectedExamId(id);
      setModalOpen(true);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load exam details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e, lang = null) => {
    const { name, value } = e.target;
    if (lang) {
      setFormData((prev) => ({
        ...prev,
        [name]: { ...prev[name], [lang]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  const startMs = formData.startDate ? new Date(formData.startDate).getTime() : NaN;
  const endMs = formData.endDate ? new Date(formData.endDate).getTime() : NaN;
  const durationSeconds = Number.isFinite(startMs) && Number.isFinite(endMs)
    ? Math.max(60, Math.floor((endMs - startMs) / 1000))
    : 0;
  
  const payload = {
    ...formData,
    durationSeconds,                             // derived from scheduled window
    maxAttempts: Number(formData.maxAttempts) || 1,
  };

  if (!payload.course?.trim()) delete payload.course;
  // Remove questions if empty array causes issues (some backends reject [])
  if (payload.questions?.length === 0) delete payload.questions;

  console.log("Sending payload:", JSON.stringify(payload, null, 2)); // ← very important for debug

  try {
    if (isEditing) {
      await axios.put(`${API_BASE_URL}/${selectedExamId}`, payload, getConfig());
      alert("Exam updated successfully!");
    } else {
      await axios.post(API_BASE_URL, payload, getConfig());
      alert("Exam created successfully!");
    }
    setModalOpen(false);
    fetchExams();
  } catch (err) {
    console.error("Full error response:", err.response?.data); // ← log full error
    setError(err.response?.data?.message || "Failed to save exam");
  } finally {
    setLoading(false);
  }
};

  const handleDelete = async (id) => {
    if (!window.confirm(t("confirm_delete_exam") || "Are you sure you want to delete this exam?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/${id}`, getConfig());
      alert(t("exam_deleted_success") || "Exam deleted successfully");
      fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete exam");
    }
  };

  const togglePublish = async (exam) => {
    if (!exam.isPublished && exam.questions.length === 0) {
      alert("Cannot publish exam without questions!");
      return;
    }
    try {
      await axios.patch(`${API_BASE_URL}/${exam._id}/publish`, {}, getConfig());
      fetchExams();
      alert(exam.isPublished ? "Exam unpublished" : "Exam published!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update publish status");
    }
  };

  // ── Select helpers ──────────────────────────────────────────────────
  const courseOptions = courses.map((c) => ({
  value: c._id,
  label: getCourseTitle(c),
}));

  const questionOptions = allQuestions.map((q) => ({
    value: q._id,
    label: getQuestionText(q),            
    difficulty: q.difficulty,
    marks: q.marks || 1,
    subject: q.subject || "",
  }));

  const selectedQuestions = formData.course || [];
  // const totalMarks = selectedQuestions.reduce((sum, id) => {
  //   const q = allQuestions.find((qq) => qq._id === id);
  //   return sum + (q?.marks || 1);
  // }, 0);

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      borderRadius: "0.75rem",
      borderColor: state.isFocused ? "#1f2937" : "#e5e7eb",
      boxShadow: state.isFocused ? "0 0 0 3px #f3f4f6" : "none",
      minHeight: "48px",
      padding: "2px 4px",
      background: "#fff",
      "&:hover": { borderColor: "#1f2937" },
    }),
    menu: (base) => ({
      ...base,
      borderRadius: "0.75rem",
      overflow: "hidden",
      boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
      border: "1px solid #e5e7eb",
      zIndex: 9999,
    }),
    option: (base, state) => ({
      ...base,
      background: state.isSelected ? "#eef2ff" : state.isFocused ? "#f9fafb" : "#fff",
      color: state.isSelected ? "#4338ca" : "#111827",
      fontWeight: state.isSelected ? 700 : 500,
      fontSize: "13px",
      padding: "10px 16px",
    }),
    multiValue: (base) => ({ ...base, background: "#eef2ff", borderRadius: "8px" }),
    multiValueLabel: (base) => ({ ...base, color: "#4338ca", fontWeight: 700, fontSize: "12px" }),
    multiValueRemove: (base) => ({
      ...base,
      color: "#6366f1",
      "&:hover": { background: "#c7d2fe", color: "#3730a3" },
    }),
    placeholder: (base) => ({ ...base, color: "#d1d5db", fontSize: "13px" }),
    input: (base) => ({ ...base, fontSize: "13px" }),
  };

  const QuestionOption = (props) => {
    const { data, innerProps, isSelected, isFocused } = props;
    return (
      <div
        {...innerProps}
        className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
          isSelected ? "bg-indigo-50" : isFocused ? "bg-gray-50" : "bg-white"
        }`}
      >
        <div className="flex-1 min-w-0">
          <p className={`text-sm leading-snug font-semibold ${isSelected ? "text-indigo-800" : "text-gray-800"}`}>
            {data.label || "—"}   {/* safe fallback */}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {data.subject && <span className="text-[11px] text-gray-400">{data.subject}</span>}
            <DiffBadge diff={data.difficulty} />
            <span className="text-[11px] text-gray-400">
              {data.marks} mark{data.marks !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        {isSelected && <span className="text-indigo-500 mt-0.5 shrink-0">✓</span>}
      </div>
    );
  };

  /* ── Helpers for assign modals ─────────────────────────────────────── */
  const getCustomerName = (c) =>
    c.name || c.fullName || c.username || c.firstName || "No Name";
  const getCustomerContact = (c) =>
    c.email || c.phone || c.mobile || c.contact || "";
  const getCustomerInitials = (c) => {
    const name = getCustomerName(c);
    return name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const filteredCustomers = allCustomers.filter((c) => {
    const q = assignSearch.toLowerCase();
    return (
      getCustomerName(c).toLowerCase().includes(q) ||
      getCustomerContact(c).toLowerCase().includes(q)
    );
  });

  const filteredQuestions = allQuestions.filter((q) => {
    const term = questionSearch.toLowerCase();
    if (!term) return true;
    const text = getQuestionText(q).toLowerCase();
    return (
      text.includes(term) ||
      (q.subject || "").toLowerCase().includes(term) ||
      (q.difficulty || "").toLowerCase().includes(term)
    );
  });

  const toggleCustomer = (id) => {
    setSelectedCustomerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllCustomers = () => setSelectedCustomerIds(filteredCustomers.map((c) => c._id));
  const clearAllCustomers = () => setSelectedCustomerIds([]);

  const selectAllQuestions = () => setSelectedQuestionIds(filteredQuestions.map((q) => q._id));
  const clearAllQuestions = () => setSelectedQuestionIds([]);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <div className="space-y-6 py-8 px-6 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Admin Panel</p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              {t("admin.exam_management.title") || "Exam Management"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 border border-indigo-100 rounded-2xl">
              <FileText size={15} className="text-indigo-500" />
              <span className="text-sm font-black text-indigo-700">{exams.length} Exams</span>
            </div>
            {hasPermission(user, 'exams:create') && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={openCreateModal}
                className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-gray-900/15 hover:bg-gray-800 transition-colors"
              >
                <Plus size={18} strokeWidth={3} />
                New Exam
              </motion.button>
            )}
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm font-medium flex items-center gap-2"
          >
            <X size={15} /> {error}
          </motion.div>
        )}

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-32">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-gray-400" size={40} />
              <p className="text-sm text-gray-500 font-medium">Loading exams...</p>
            </div>
          </div>
        ) : exams.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-20 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen size={28} className="text-gray-300" />
            </div>
            <p className="text-xl font-black text-gray-700 mb-1.5">No exams yet</p>
            <p className="text-gray-400 text-sm">Click "New Exam" to get started</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="w-14 px-6 py-5" />
                  {[
                    { label: "Status", icon: null },
                    { label: "Title", icon: FileText },
                    { label: "Course", icon: GraduationCap },
                    { label: "Duration", icon: Clock },
                    { label: "Schedule", icon: Calendar },
                    { label: "Questions / Marks", icon: BarChart3 },
                    { label: "Actions", icon: null },
                  ].map(({ label, icon: Icon }) => (
                    <th key={label} className="px-6 py-5 text-left">
                      <div className="flex items-center gap-1.5">
                        {Icon && <Icon size={12} className="text-gray-300" />}
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">
                          {label}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {exams.map((exam, idx) => {
                  const isExpanded = expandedExamId === exam._id;
                  const examQuestions = getQuestionsForExam(exam);
                  const totalExamMarks =
                    exam.totalMarks || examQuestions.reduce((s, q) => s + (q.marks || 1), 0);

                  return (
                    <React.Fragment key={exam._id}>
                      <motion.tr
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        onClick={() => toggleExpand(exam._id)}
                        className={`group border-b border-gray-50 cursor-pointer transition-all ${
                          isExpanded ? "bg-indigo-50/30" : "hover:bg-gray-50/70"
                        }`}
                      >
                        <td className="px-6 py-5">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all mx-auto ${
                              isExpanded
                                ? "bg-indigo-100 text-indigo-600"
                                : "bg-gray-100 text-gray-400 group-hover:bg-gray-200"
                            }`}
                          >
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <StatusBadge isPublished={exam.isPublished} />
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-black text-gray-900 text-sm leading-snug">
                            {exam.title?.[language] || exam.title?.en || "Untitled Exam"}
                          </p>
                        </td>
                     <td className="px-6 py-5">
  {exam.course ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">
      <GraduationCap size={11} />
      {typeof exam.course.title === 'string' 
        ? exam.course.title 
        : (exam.course.title?.[language] || exam.course.title?.en || "Course Name Missing")}
    </span>
  ) : (
    <span className="text-gray-400 text-xs">—</span>
  )}
</td>
                        <td className="px-6 py-5">
                          {((exam.duration ?? getWindowMinutes(exam.startDate, exam.endDate)) != null) ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                              <Clock size={11} /> {exam.duration ?? getWindowMinutes(exam.startDate, exam.endDate)} min
                            </span>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          {exam.startDate ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-bold text-gray-900">
                                {new Date(exam.startDate).toLocaleDateString()}
                              </span>
                              <span className="text-[10px] text-gray-500 font-medium">
                                {new Date(exam.startDate).toLocaleTimeString()}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-900">{examQuestions.length}</span>
                            <span className="text-xs text-gray-400">/ {totalExamMarks} mk</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            {hasPermission(user, 'exams:update') && (
                              <button
                                onClick={() => openEditModal(exam._id)}
                                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                title="Edit Exam"
                              >
                                <Pencil size={15} />
                              </button>
                            )}
                            {hasPermission(user, 'exams:delete') && (
                              <button
                                onClick={() => handleDelete(exam._id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                title="Delete Exam"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>

                      {/* Expandable row details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <tr className="bg-gray-50/30 border-b border-gray-100">
                            <td colSpan={7} className="px-10 py-8">
                              <motion.div
                                initial={{ opacity: 0, y: -10, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: "auto" }}
                                exit={{ opacity: 0, y: -10, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="max-w-5xl">
                                  {/* Quick Actions inside expand */}
                                  <div className="flex items-center gap-3 mb-8">
                                    {hasPermission(user, 'exams:publish') && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          togglePublish(exam);
                                        }}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                                          exam.isPublished
                                            ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                                            : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                        }`}
                                      >
                                        {exam.isPublished ? "Unpublish" : "Publish Exam"}
                                      </button>
                                    )}
                                    <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
                                      {hasPermission(user, 'exams:enroll') && (
                                        <button
                                          onClick={() => openAssignModal(exam)}
                                          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all text-xs font-bold shadow-sm"
                                        >
                                          <Users size={14} />
                                          Assign Students ({(exam.allowedStudents || []).length})
                                        </button>
                                      )}
                                      {hasPermission(user, 'exams:update') && (
                                        <button
                                          onClick={() => openAssignQuestionsModal(exam)}
                                          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all text-xs font-bold shadow-sm"
                                        >
                                          <FileText size={14} />
                                          Manage Questions ({exam.questions?.length || 0})
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  <div className="mb-6">
                                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                      Questions ({examQuestions.length}) — Total: {totalExamMarks} marks
                                    </h4>
                                    {examQuestions.length === 0 ? (
                                      <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-gray-200">
                                        <p className="text-gray-400 font-medium">No questions added yet.</p>
                                      </div>
                                    ) : (
                                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {examQuestions.map((q, i) => (
                                          <motion.div
                                            key={q._id || i}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.02 }}
                                            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow transition-shadow"
                                          >
                                            <div className="flex justify-between items-start gap-3 mb-3">
                                              <p className="font-semibold text-gray-900 text-sm leading-tight flex-1">
                                                {getQuestionText(q)}
                                              </p>
                                              <DiffBadge diff={q.difficulty} />
                                            </div>
                                            {q.options?.length > 0 && (
                                              <ul className="space-y-2 mt-3">
                                                {q.options.map((opt, idx) => (
                                                  <li
                                                    key={idx}
                                                    className={`flex items-center gap-2.5 text-sm px-3 py-2 rounded-xl ${
                                                      opt.isCorrect
                                                        ? "bg-emerald-50/70 border border-emerald-200 text-emerald-800"
                                                        : "bg-gray-50 text-gray-600"
                                                    }`}
                                                  >
                                                    <div
                                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${
                                                        opt.isCorrect
                                                          ? "bg-emerald-600 border-emerald-600 text-white"
                                                          : "border-gray-300"
                                                      }`}
                                                    >
                                                      {opt.isCorrect ? "✓" : ""}
                                                    </div>
                                                    {opt.text?.[language] || opt.text?.en || opt.text || "—"}
                                                  </li>
                                                ))}
                                              </ul>
                                            )}
                                            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100 text-xs">
                                              {q.subject && (
                                                <span className="font-medium text-gray-500">{q.subject}</span>
                                              )}
                                              <span className="font-black text-gray-700">
                                                {q.marks || 1} mark{q.marks !== 1 ? "s" : ""}
                                              </span>
                                            </div>
                                          </motion.div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT EXAM MODAL */}
     {/* CREATE / EDIT EXAM MODAL */}
<AnimatePresence>
  {modalOpen && (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center shadow-lg">
              {isEditing ? (
                <Pencil size={18} className="text-white" />
              ) : (
                <Plus size={20} className="text-white" strokeWidth={3} />
              )}
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">
                {isEditing ? "EDIT MODE" : "NEW EXAM"}
              </p>
              <h2 className="text-xl font-black text-gray-900 tracking-tight">
                {isEditing ? formData.title?.en || "Edit Exam" : "Create New Exam"}
              </h2>
            </div>
          </div>
          <button
            onClick={() => setModalOpen(false)}
            className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 transition flex items-center justify-center text-gray-500 hover:text-gray-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-8 py-8 space-y-9">
            <div>
              <SectionLabel>Exam Title (required in all languages) *</SectionLabel>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { lang: "en", flag: "🇬🇧 EN", label: "English" },
                  { lang: "hi", flag: "🇮🇳 हिंदी", label: "Hindi" },
                  { lang: "gu", flag: "🇮🇳 ગુજરાતી", label: "Gujarati" },
                ].map(({ lang, flag, label }) => (
                  <div key={lang}>
                    <label className="text-xs font-bold text-gray-500 block mb-1.5">{flag}</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title[lang] || ""}
                      onChange={(e) => handleInputChange(e, lang)}
                      required
                      placeholder={`${label} title...`}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionLabel>Description (optional)</SectionLabel>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { lang: "en", flag: "🇬🇧 EN" },
                  { lang: "hi", flag: "🇮🇳 हिंदी" },
                  { lang: "gu", flag: "🇮🇳 ગુજરાતી" },
                ].map(({ lang, flag }) => (
                  <div key={lang}>
                    <label className="text-xs font-bold text-gray-500 block mb-1.5">{flag}</label>
                    <textarea
                      name="description"
                      value={formData.description[lang] || ""}
                      onChange={(e) => handleInputChange(e, lang)}
                      rows={4}
                      placeholder="Optional description..."
                      className={`${inputCls} resize-none`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Max Attempts">
                <input
                  type="number"
                  min="1"
                  name="maxAttempts"
                  value={formData.maxAttempts}
                  onChange={handleInputChange}
                  placeholder="1"
                  className={inputCls}
                />
              </Field>

              <Field label="Start Date & Time *">
                <input
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  required
                  className={inputCls}
                />
              </Field>

              <Field label="End Date & Time *">
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  required
                  className={inputCls}
                />
              </Field>
            </div>

            {(formData.startDate && formData.endDate) && (
              <p className="mt-2 text-xs text-gray-500">
                Duration (auto): {getWindowMinutes(formData.startDate, formData.endDate) ?? "—"} min
              </p>
            )}

            <Field label="Associated Course (optional)">
              {coursesLoading ? (
                <div className="flex items-center gap-2 text-gray-500 py-3">
                  <Loader2 className="animate-spin" size={16} /> Loading courses...
                </div>
              ) : (
                <Select
                  isClearable
                  options={courseOptions}
                  value={courseOptions.find((o) => o.value === formData.course) || null}
                  onChange={(opt) => setFormData((p) => ({ ...p, course: opt?.value || "" }))}
                  placeholder="Select or search course..."
                  styles={selectStyles}
                  noOptionsMessage={() => "No courses found"}
                />
              )}
            </Field>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl text-sm font-medium flex items-center gap-2">
                <X size={15} /> {error}
              </div>
            )}
          </div>

          <div className="px-8 py-6 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              {isEditing ? "Modifying existing exam" : "Fields marked * are required"}
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-7 py-3 border border-gray-300 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-gray-900 text-white rounded-xl font-black text-sm shadow-lg shadow-gray-900/20 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {loading && <Loader2 size={15} className="animate-spin" />}
                {loading ? "Saving..." : isEditing ? "Update Exam" : "Create Exam"}
              </motion.button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  )}
</AnimatePresence>

     {/* ASSIGN STUDENTS MODAL */}
      <AnimatePresence>
        {assignModalOpen && selectedExamForAssign && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 40 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="px-8 py-6 border-b border-gray-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                      <Users size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">
                        Assign Students
                      </p>
                      <h2 className="text-lg font-black text-gray-900 leading-tight">
                        {selectedExamForAssign.title?.[language] || "Selected Exam"}
                      </h2>
                    </div>
                  </div>
                  <button
                    onClick={() => setAssignModalOpen(false)}
                    className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition shrink-0 mt-0.5"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="flex items-center gap-3 mt-5">
                  <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <UserCheck size={14} className="text-indigo-500" />
                    <span className="text-xs font-black text-indigo-700">
                      {selectedCustomerIds.length} Selected
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl">
                    <Users size={14} className="text-gray-500" />
                    <span className="text-xs font-black text-gray-600">
                      {allCustomers.length} Total
                    </span>
                  </div>
                  {selectedCustomerIds.length > 0 && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={clearAllCustomers}
                      className="flex items-center gap-1.5 px-4 py-2 bg-red-50 border border-red-100 rounded-xl text-xs font-bold text-red-600 hover:bg-red-100 transition ml-auto"
                    >
                      <UserMinus size={13} />
                      Clear All
                    </motion.button>
                  )}
                </div>
              </div>

              <div className="px-8 py-4 border-b border-gray-50 bg-gray-50/50">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full pl-11 pr-4 py-3 bg-white rounded-xl border border-gray-200 text-sm font-medium text-gray-800 placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all"
                  />
                  {assignSearch && (
                    <button
                      onClick={() => setAssignSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {customersLoading ? (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <Loader2 className="animate-spin mb-3" size={30} />
                    <p className="text-sm font-medium">Loading students...</p>
                  </div>
                ) : allCustomers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center px-8">
                    <div className="w-14 h-14 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-center mb-4">
                      <Users size={22} className="text-amber-400" />
                    </div>
                    <p className="font-bold text-gray-700 mb-1">No students found</p>
                    <p className="text-sm text-gray-400">Check if any customers exist in database</p>
                  </div>
                ) : filteredCustomers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                    <p className="font-semibold text-gray-500 text-sm">No results for "{assignSearch}"</p>
                  </div>
                ) : (
                  <div className="px-4 py-3 space-y-1">
                    {filteredCustomers.length > 1 && (
                      <div className="px-4 py-2 mb-1">
                        <button
                          onClick={
                            filteredCustomers.every((c) => selectedCustomerIds.includes(c._id))
                              ? clearAllCustomers
                              : selectAllCustomers
                          }
                          className="text-xs font-black text-indigo-600 hover:text-indigo-800 transition"
                        >
                          {filteredCustomers.every((c) => selectedCustomerIds.includes(c._id))
                            ? "Deselect All"
                            : `Select All (${filteredCustomers.length})`}
                        </button>
                      </div>
                    )}

                    {filteredCustomers.map((customer, i) => {
                      const isSelected = selectedCustomerIds.includes(customer._id);
                      const name = getCustomerName(customer);
                      const contact = getCustomerContact(customer);
                      const initials = getCustomerInitials(customer);
                      const colorClass = avatarColors[i % avatarColors.length];

                      return (
                        <motion.div
                          key={customer._id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: Math.min(i * 0.02, 0.3) }}
                          onClick={() => toggleCustomer(customer._id)}
                          className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl cursor-pointer transition-all select-none ${
                            isSelected
                              ? "bg-indigo-50 border border-indigo-200 shadow-sm shadow-indigo-100"
                              : "hover:bg-gray-50 border border-transparent"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${colorClass}`}
                          >
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-bold truncate ${
                                isSelected ? "text-indigo-900" : "text-gray-800"
                              }`}
                            >
                              {name}
                            </p>
                            {contact && (
                              <p className="text-xs text-gray-400 font-medium truncate mt-0.5">
                                {contact}
                              </p>
                            )}
                          </div>
                          <div
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-600"
                                : "border-gray-300 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <path
                                  d="M1.5 5L4 7.5L8.5 2.5"
                                  stroke="white"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500 font-medium">
                  {selectedCustomerIds.length > 0
                    ? `${selectedCustomerIds.length} student${selectedCustomerIds.length !== 1 ? "s" : ""} will be assigned`
                    : "No students selected"}
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setAssignModalOpen(false)}
                    className="px-6 py-2.5 border border-gray-200 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={async () => {
                      if (
                        selectedCustomerIds.length === 0 &&
                        !window.confirm("Assign 0 students? This will clear existing assignments.")
                      ) return;

                      setAssignSaving(true);
                      try {
                        await axios.post(
                          `${API_BASE_URL}/${selectedExamForAssign._id}/assign-students`,
                          { students: selectedCustomerIds },
                          getConfig()
                        );
                        setAssignModalOpen(false);
                        fetchExams();
                      } catch (err) {
                        alert(err.response?.data?.message || "Failed to assign students");
                      } finally {
                        setAssignSaving(false);
                      }
                    }}
                    disabled={assignSaving}
                    className="px-7 py-2.5 bg-indigo-600 text-white rounded-xl font-black text-sm hover:bg-indigo-700 disabled:opacity-50 transition flex items-center gap-2 shadow-md shadow-indigo-200"
                  >
                    {assignSaving ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <UserCheck size={14} />
                        Save Assignments
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ASSIGN / MANAGE QUESTIONS MODAL */}
      <AnimatePresence>
        {assignQuestionModalOpen && selectedExamForQuestions && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 40 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="px-8 py-6 border-b border-gray-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200">
                      <FileText size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">
                        Manage Questions
                      </p>
                      <h2 className="text-lg font-black text-gray-900 leading-tight">
                        {getQuestionText(selectedExamForQuestions) || "Selected Exam"}
                      </h2>
                    </div>
                  </div>
                  <button
                    onClick={() => setAssignQuestionModalOpen(false)}
                    className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800 transition shrink-0 mt-0.5"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="flex items-center gap-3 mt-5">
                  <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-100 rounded-xl">
                    <FileText size={14} className="text-purple-500" />
                    <span className="text-xs font-black text-purple-700">
                      {selectedQuestionIds.length} Selected
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl">
                    <BarChart3 size={14} className="text-gray-500" />
                    <span className="text-xs font-black text-gray-600">
                      {allQuestions.length} Total
                    </span>
                  </div>
                  {selectedQuestionIds.length > 0 && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={clearAllQuestions}
                      className="flex items-center gap-1.5 px-4 py-2 bg-red-50 border border-red-100 rounded-xl text-xs font-bold text-red-600 hover:bg-red-100 transition ml-auto"
                    >
                      <Trash2 size={13} />
                      Clear All
                    </motion.button>
                  )}
                </div>
              </div>

              <div className="px-8 py-4 border-b border-gray-50 bg-gray-50/50">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={questionSearch}
                    onChange={(e) => setQuestionSearch(e.target.value)}
                    placeholder="Search question text, subject, difficulty..."
                    className="w-full pl-11 pr-4 py-3 bg-white rounded-xl border border-gray-200 text-sm font-medium text-gray-800 placeholder:text-gray-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 transition-all"
                  />
                  {questionSearch && (
                    <button
                      onClick={() => setQuestionSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
                {questionsLoading ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="animate-spin mb-3" size={30} />
                    <p className="text-sm font-medium text-gray-500">Loading questions...</p>
                  </div>
                ) : filteredQuestions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-8">
                    <p className="font-semibold text-gray-500 text-sm">
                      {questionSearch ? `No results for "${questionSearch}"` : "No questions available"}
                    </p>
                  </div>
                ) : (
                  <>
                    {filteredQuestions.length > 1 && (
                      <div className="px-4 py-2 mb-1">
                        <button
                          onClick={
                            filteredQuestions.every((q) => selectedQuestionIds.includes(q._id))
                              ? clearAllQuestions
                              : selectAllQuestions
                          }
                          className="text-xs font-black text-purple-600 hover:text-purple-800 transition"
                        >
                          {filteredQuestions.every((q) => selectedQuestionIds.includes(q._id))
                            ? "Deselect All"
                            : `Select All (${filteredQuestions.length})`}
                        </button>
                      </div>
                    )}

                    {filteredQuestions.map((q, i) => {
                      const isSelected = selectedQuestionIds.includes(q._id);
                      const colorClass = avatarColors[i % avatarColors.length];

                      return (
                        <motion.div
                          key={q._id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: Math.min(i * 0.02, 0.3) }}
                          onClick={() =>
                            setSelectedQuestionIds((prev) =>
                              prev.includes(q._id)
                                ? prev.filter((id) => id !== q._id)
                                : [...prev, q._id]
                            )
                          }
                          className={`flex items-start gap-4 px-4 py-4 rounded-2xl cursor-pointer transition-all select-none border ${
                            isSelected
                              ? "bg-purple-50 border-purple-200 shadow-sm"
                              : "hover:bg-gray-50 border-transparent"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${colorClass}`}
                          >
                            Q{i + 1}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-bold truncate ${
                                isSelected ? "text-purple-900" : "text-gray-800"
                              }`}
                            >
                              {getQuestionText(q).slice(0, 85)}
                              {getQuestionText(q).length > 85 && "..."}
                            </p>
                            <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
                              {q.subject && <span className="text-xs text-gray-500">{q.subject}</span>}
                              <DiffBadge diff={q.difficulty} />
                              <span className="text-xs font-medium text-gray-600">
                                {q.marks || 1} mark{q.marks !== 1 ? "s" : ""}
                              </span>
                            </div>
                          </div>

                          <div
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-1 ${
                              isSelected ? "bg-purple-600 border-purple-600" : "border-gray-300 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <path
                                  d="M1.5 5L4 7.5L8.5 2.5"
                                  stroke="white"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </>
                )}
              </div>

              <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500 font-medium">
                  {selectedQuestionIds.length} question{selectedQuestionIds.length !== 1 ? "s" : ""} selected
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setAssignQuestionModalOpen(false)}
                    className="px-6 py-2.5 border border-gray-200 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={async () => {
                      setAssignQuestionSaving(true);
                      try {
                        await axios.patch(
                          `${API_BASE_URL}/${selectedExamForQuestions._id}/questions`,
                          { questionIds: selectedQuestionIds },
                          getConfig()
                        );
                        alert("Questions updated successfully!");
                        setAssignQuestionModalOpen(false);
                        fetchExams();
                      } catch (err) {
                        alert(err.response?.data?.message || "Failed to update questions");
                      } finally {
                        setAssignQuestionSaving(false);
                      }
                    }}
                    disabled={assignQuestionSaving}
                    className="px-7 py-2.5 bg-purple-600 text-white rounded-xl font-black text-sm hover:bg-purple-700 disabled:opacity-50 transition flex items-center gap-2 shadow-md shadow-purple-200"
                  >
                    {assignQuestionSaving ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <FileText size={14} />
                        Save Questions
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminExams;
