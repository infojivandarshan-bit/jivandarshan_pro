import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import {
    Search,
    RefreshCcw,
    Plus,
    Briefcase,
    CheckCircle2,
    XCircle,
    ChevronUp,
    ChevronDown,
    Settings2,
    PencilLine,
    Trash2,
    FileText,
    Video,
    User,
    Image as ImageIcon,
    Globe,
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
import MediaLibrary from '../../components/admin/MediaLibrary';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const API_URL = import.meta.env.VITE_API_URL;

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "HI" },
  { code: "gu", label: "ગુજરાતી", short: "GU" },
];

const AdminCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [examsList, setExamsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [activeTab, setActiveTab] = useState('basic');
    const [updatingId, setUpdatingId] = useState(null);

    const [tableLang, setTableLang] = useState('en');
    const [activeLang, setActiveLang] = useState('en');

    const [showLibrary, setShowLibrary] = useState(false);
    const [libraryType, setLibraryType] = useState('video');
    const [targetLectureIndex, setTargetLectureIndex] = useState(null);
    const [targetSectionIndex, setTargetSectionIndex] = useState(null);
    const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const initialFormState = {
        title: { en: '', hi: '', gu: '' },
        subtitle: { en: '', hi: '', gu: '' },
        description: { en: '', hi: '', gu: '' },
        category: '',
        instructor: '',
        level: 'beginner',
        language: 'English',
        price: '',
        discountedPrice: '',
        discountPercent: '',
        duration: '',
        whatYouWillLearn: [{ en: '', hi: '', gu: '' }],
        benefits: [{ en: '', hi: '', gu: '' }],
        whoIsThisFor: [{ en: '', hi: '', gu: '' }],
        thumbnail: null,
        thumbnailPreviewUrl: null,
        sections: [],
        lectures: [],
        isActive: true
    };

  const [formData, setFormData] = useState(initialFormState);

    const getThumbnailPreviewUrl = (thumbnailData) => {
        if (!thumbnailData) return null;

        let path = '';

        if (typeof thumbnailData === 'string') {
            path = thumbnailData;
        } else if (typeof thumbnailData === 'object' && thumbnailData !== null) {
            path = thumbnailData.url || thumbnailData.filename || thumbnailData._id || '';
        }

        if (!path) return null;

        let fullUrl;

        if (path.startsWith('https://') || path.startsWith('http://')) {
            fullUrl = path;
        }
        else if (path.includes('/uploads/thumbnails/') || path.includes('/thumbnails/')) {
            fullUrl = `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
        }
        else if (path.startsWith('/')) {
            fullUrl = `${API_URL}${path}`;
        }
        else {
            fullUrl = `${API_URL}/uploads/thumbnails/${path}`;
        }

        return fullUrl;
    };

const getLangValue = (obj, lang = 'en') => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    if (typeof obj === 'object') {
        return obj[lang] || obj.en || obj[Object.keys(obj)[0]] || '';
    }
    return String(obj);
};

const toNumberOrNull = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

const roundInr = (value) => Math.round(value);

const calcDiscountedPriceFromPercent = (price, percent) => {
    const p = Number(price) || 0;
    const d = Number(percent) || 0;
    if (p <= 0 || d <= 0) return null;
    const clamped = Math.min(100, Math.max(0, d));
    const discounted = p - (p * clamped) / 100;
    const rounded = roundInr(discounted);
    return Math.max(0, rounded);
};

const calcDiscountPercentFromPrices = (price, discountedPrice) => {
    const p = Number(price) || 0;
    const dp = Number(discountedPrice) || 0;
    if (p <= 0 || dp <= 0 || dp >= p) return null;
    return Math.round(((p - dp) / p) * 100);
};

const updateTopLevelLang = (field, value) => {
    setFormData(prev => {
        // Make sure we never lose other languages
        const current = prev[field] || { en: '', hi: '', gu: '' };
        return {
            ...prev,
            [field]: {
                ...current,
                [activeLang]: value
            }
        };
    });
};

const updateArrayLangItem = (field, index, value) => {
        setFormData((prev) => {
            const arr = [...prev[field]];
            arr[index] = { ...arr[index], [activeLang]: value };
            return { ...prev, [field]: arr };
        });
    };

  const updateLectureLangField = (index, subField, value) => {
        setFormData((prev) => {
            const lectures = [...prev.lectures];
            lectures[index] = {
                ...lectures[index],
                [subField]: { ...lectures[index][subField], [activeLang]: value },
            };
            return { ...prev, lectures };
        });
    };

const updateSectionTitle = (sectionIndex, value) => {
        setFormData((prev) => {
            const sections = [...prev.sections];
            const section = sections[sectionIndex] || { title: { en:'', hi:'', gu:'' }, lectures: [] };
            section.title = { ...section.title, [activeLang]: value };
            sections[sectionIndex] = section;
            return { ...prev, sections };
        });
    };

const updateSectionLectureLangField = (sectionIndex, lectureIndex, subField, value) => {
        setFormData((prev) => {
            const sections = [...prev.sections];
            const section = sections[sectionIndex] || { lectures: [] };
            const lectures = section.lectures ? [...section.lectures] : [];
            const lecture = lectures[lectureIndex] || { title:{en:'',hi:'',gu:''}, description:{en:'',hi:'',gu:''} };
            lecture[subField] = { ...lecture[subField], [activeLang]: value };
            lectures[lectureIndex] = lecture;
            sections[sectionIndex] = { ...section, lectures };
            return { ...prev, sections };
        });
    };

 useEffect(() => {
        fetchCourses();
        fetchCategories();
        fetchTeamMembers();
        fetchExams();
    }, []);

 const fetchCourses = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/courses/all');
            setCourses(response.data.data || []);
            console.log('API Response:', response?.data);
console.log('Setting courses to:', response?.data?.data || []);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/admin/categories');
            setCategories(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    const fetchTeamMembers = async () => {
        try {
            const response = await api.get('/admin/team');
            setTeamMembers(Array.isArray(response.data) ? response.data : response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch team members:', error);
            setTeamMembers([]);
        }
    };

    const fetchExams = async () => {
        try {
            const response = await api.get('/admin/exams');
            setExamsList(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch exams for dropdown:', error);
            setExamsList([]);
        }
    };

  const handleLibrarySelect = (file) => {
        if (!file?._id) {
            alert("Selected media has no _id");
            return;
        }

        const displayName = file.filename || (file.url ? file.url.split("/").pop() : "Untitled");

        setFormData((prev) => {
            if (targetLectureIndex === -1) {
                return {
                    ...prev,
                    thumbnail: file._id,
                    thumbnailPreviewUrl: file.url || getThumbnailPreviewUrl(file),
                };
            }

            if (targetLectureIndex !== null) {
                // If it's a section-based lecture
                if (targetSectionIndex !== null) {
                    const sections = [...prev.sections];
                    const section = { ...sections[targetSectionIndex] };
                    const lectures = [...(section.lectures || [])];
                    const l = { ...lectures[targetLectureIndex] };

                    if (libraryType === "video") {
                        l.video = file._id;
                        l.videoPreviewUrl = file.url;
                        l.videoDisplayName = displayName;
                    } else if (libraryType === "pdf") {
                        const currentPdf = (typeof l.pdf === 'object' && l.pdf !== null) ? { ...l.pdf } : { en: l.pdf || null, hi: null, gu: null };
                        const currentPdfPreviewUrl = (typeof l.pdfPreviewUrl === 'object' && l.pdfPreviewUrl !== null) ? { ...l.pdfPreviewUrl } : { en: l.pdfPreviewUrl || null, hi: null, gu: null };
                        const currentPdfDisplayName = (typeof l.pdfDisplayName === 'object' && l.pdfDisplayName !== null) ? { ...l.pdfDisplayName } : { en: l.pdfDisplayName || null, hi: null, gu: null };

                        currentPdf[activeLang] = file._id;
                        currentPdfPreviewUrl[activeLang] = file.url;
                        currentPdfDisplayName[activeLang] = displayName;

                        l.pdf = currentPdf;
                        l.pdfPreviewUrl = currentPdfPreviewUrl;
                        l.pdfDisplayName = currentPdfDisplayName;
                    }

                    lectures[targetLectureIndex] = l;
                    section.lectures = lectures;
                    sections[targetSectionIndex] = section;
                    return { ...prev, sections };
                } else {
                    // Flat lecture
                    const lectures = [...prev.lectures];
                    const l = { ...lectures[targetLectureIndex] };

                    if (libraryType === "video") {
                        l.video = file._id;
                        l.videoPreviewUrl = file.url;
                        l.videoDisplayName = displayName;
                    } else if (libraryType === "pdf") {
                        const currentPdf = (typeof l.pdf === 'object' && l.pdf !== null) ? { ...l.pdf } : { en: l.pdf || null, hi: null, gu: null };
                        const currentPdfPreviewUrl = (typeof l.pdfPreviewUrl === 'object' && l.pdfPreviewUrl !== null) ? { ...l.pdfPreviewUrl } : { en: l.pdfPreviewUrl || null, hi: null, gu: null };
                        const currentPdfDisplayName = (typeof l.pdfDisplayName === 'object' && l.pdfDisplayName !== null) ? { ...l.pdfDisplayName } : { en: l.pdfDisplayName || null, hi: null, gu: null };

                        currentPdf[activeLang] = file._id;
                        currentPdfPreviewUrl[activeLang] = file.url;
                        currentPdfDisplayName[activeLang] = displayName;

                        l.pdf = currentPdf;
                        l.pdfPreviewUrl = currentPdfPreviewUrl;
                        l.pdfDisplayName = currentPdfDisplayName;
                    }

                    lectures[targetLectureIndex] = l;
                    return { ...prev, lectures };
                }
            }

            return prev;
        });

        setShowLibrary(false);
        setTargetLectureIndex(null);
        setTargetSectionIndex(null);
    };

    const openLibrary = (type, index = null, sectionIdx = null) => {
        setLibraryType(type);
        setTargetLectureIndex(index);
        setTargetSectionIndex(sectionIdx);
        setShowLibrary(true);
    };

   const handleOpenModal = (mode, course = null) => {
        setModalMode(mode);
        setActiveLang('en');

        if (mode === 'edit' && course) {
           const safeMulti = (val) => {
    if (typeof val === 'object' && val !== null && ('en' in val || 'hi' in val || 'gu' in val)) {
        return val;
    }
    return { en: val || '', hi: '', gu: '' };
};

            const priceValue = Number(course.price || 0);
            const discountedValue = Number(course.discountedPrice || 0);
            const discountPercentValue = calcDiscountPercentFromPrices(priceValue, discountedValue);

            setFormData({
                title: safeMulti(course.title),
                subtitle: safeMulti(course.subtitle),
                description: safeMulti(course.description),
                category: course.category?._id || course.category || '',
                instructor: course.instructor?._id || course.instructor || '',
                level: course.level || 'beginner',
                language: course.language || 'English',
                price: course.price || '',
                discountedPrice: course.discountedPrice || '',
                discountPercent: discountPercentValue != null ? String(discountPercentValue) : '',
                duration: course.duration || '',
                whatYouWillLearn: Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0
                    ? course.whatYouWillLearn.map(safeMulti)
                    : [{ en: '', hi: '', gu: '' }],
                benefits: Array.isArray(course.benefits) && course.benefits.length > 0
                    ? course.benefits.map(safeMulti)
                    : [{ en: '', hi: '', gu: '' }],
                whoIsThisFor: Array.isArray(course.whoIsThisFor) && course.whoIsThisFor.length > 0
                    ? course.whoIsThisFor.map(safeMulti)
                    : [{ en: '', hi: '', gu: '' }],
                thumbnail: typeof course.thumbnail === 'object'
                    ? course.thumbnail._id
                    : course.thumbnail || null,
                thumbnailPreviewUrl: getThumbnailPreviewUrl(
                    typeof course.thumbnail === 'object'
                        ? course.thumbnail.url || course.thumbnail.filename
                        : course.thumbnail
                ),
                sections: course.sections?.map((sec, secIdx) => ({
                    title: safeMulti(sec.title),
                    order: sec.order || secIdx + 1,
                    lectures: Array.isArray(sec.lectures) ? sec.lectures.map((l, idx) => ({
                        title: safeMulti(l.title),
                        description: safeMulti(l.description),
                        duration: l.duration || '',
                        video: l.video?._id || l.video || null,
                        pdf: l.pdf?._id || l.pdf || null,
                        exam: l.exam?._id || l.exam || null,
                        videoPreviewUrl: l.video?.url,
                        pdfPreviewUrl: l.pdf?.url,
                        examPreviewTitle: l.exam?.title?.en || null,
                        videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
                        pdfDisplayName: l.pdf?.filename || (l.pdf?.url?.split('/').pop() || null),
                        whatsappGroupLink: l.whatsappGroupLink || '',
                        isActive: l.isActive !== false,
                        order: l.order || idx + 1
                    })) : []
                })) || [],
                lectures: course.lectures?.map(l => ({
                    title: safeMulti(l.title),
                    description: safeMulti(l.description),
                    duration: l.duration || '',
                    video: l.video?._id || l.video || null,
                    pdf: l.pdf || { en: null, hi: null, gu: null },
                    exam: l.exam?._id || l.exam || null,
                    videoPreviewUrl: l.video?.url,
                    pdfPreviewUrl: l.pdfPreviewUrl || { en: null, hi: null, gu: null },
                    examPreviewTitle: l.exam?.title?.en || null,
                    videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
                    pdfDisplayName: l.pdfDisplayName || { en: null, hi: null, gu: null },
                    whatsappGroupLink: l.whatsappGroupLink || '',
                    isActive: l.isActive !== false
                })) || [],
                isActive: course.isActive !== false
            });
            setSelectedCourse(course);
        } else {
            setFormData(initialFormState);
        }
        setActiveTab('basic');
        setShowModal(true);
    };
    // ─── Language Tab Component ─────────────────────────────────

 const LangTab = ({ lang }) => (
        <button
            type="button"
            onClick={() => setActiveLang(lang.code)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                activeLang === lang.code
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
        >
            {lang.short}
        </button>
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const priceValue = Number(formData.price) || 0;
            const discountedValueFromInput = toNumberOrNull(formData.discountedPrice);
            const discountPercentValue = toNumberOrNull(formData.discountPercent);

            let finalDiscountedPrice = discountedValueFromInput;
            if ((finalDiscountedPrice === null || finalDiscountedPrice === undefined) && discountPercentValue != null) {
                finalDiscountedPrice = calcDiscountedPriceFromPercent(priceValue, discountPercentValue);
            }

            // Normalize invalid discounts → remove discount
            if (
                finalDiscountedPrice == null ||
                !Number.isFinite(finalDiscountedPrice) ||
                finalDiscountedPrice <= 0 ||
                finalDiscountedPrice >= priceValue
            ) {
                finalDiscountedPrice = undefined;
            }

            const payload = {
                title: formData.title,
                subtitle: formData.subtitle,
                description: formData.description,
                category: formData.category,
                instructor: formData.instructor,
                level: formData.level,
                language: formData.language,
                price: priceValue,
                discountedPrice: finalDiscountedPrice,
                duration: formData.duration?.trim() || undefined,
                whatYouWillLearn: formData.whatYouWillLearn
                    .map(item => ({
                        en: (item.en || '').trim(),
                        hi: (item.hi || '').trim(),
                        gu: (item.gu || '').trim()
                    }))
                    .filter(item => item.en || item.hi || item.gu),
                benefits: formData.benefits
                    .map(item => ({
                        en: (item.en || '').trim(),
                        hi: (item.hi || '').trim(),
                        gu: (item.gu || '').trim()
                    }))
                    .filter(item => item.en || item.hi || item.gu),
                whoIsThisFor: formData.whoIsThisFor
                    .map(item => ({
                        en: (item.en || '').trim(),
                        hi: (item.hi || '').trim(),
                        gu: (item.gu || '').trim()
                    }))
                    .filter(item => item.en || item.hi || item.gu),
                sections: formData.sections.map(section => ({
                    title: section.title,
                    order: section.order,
                    lectures: section.lectures?.map(lec => ({
                        title: lec.title,
                        description: lec.description,
                        duration: lec.duration?.trim() || undefined,
                        video: lec.video || undefined,
                        pdf: lec.pdf || undefined,
                        exam: lec.exam || undefined,
                        whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
                        isActive: lec.isActive !== false,
                        order: lec.order
                    })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu)
                })).filter(section => section.title?.en || section.title?.hi || section.title?.gu),
                lectures: formData.lectures.map(lec => ({
                    title: lec.title,
                    description: lec.description,
                    duration: lec.duration?.trim() || undefined,
                    video: lec.video || undefined,
                    pdf: lec.pdf || undefined,
                    exam: lec.exam || undefined,
                    whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
                    isActive: lec.isActive !== false
                })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu),
                isActive: formData.isActive
            };
            if (formData.thumbnail) {
                payload.thumbnail = formData.thumbnail;
            }

            if (modalMode === 'create') {
                await api.post('/admin/courses', payload);
            } else {
                await api.patch(`/admin/courses/${selectedCourse._id}`, payload);
            }

            await fetchCourses();
            setShowModal(false);
        } catch (error) {
            console.error('Failed to save course:', error);
            alert('Failed to save course.\n' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

 const toggleStatus = async (id, currentStatus) => {
        setUpdatingId(id);
        try {
            await api.patch(`/admin/courses/${id}`, { isActive: !currentStatus });
            setCourses(prev => prev.map(c => c._id === id ? { ...c, isActive: !currentStatus } : c));
        } catch (error) {
            console.error('Failed to toggle status:', error);
        } finally {
            setUpdatingId(null);
        }
    };

const deleteCourse = async (id) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        try {
            await api.delete(`/admin/courses/${id}`);
            setCourses(prev => prev.filter(c => c._id !== id));
        } catch (error) {
            console.error('Failed to delete course:', error);
        }
    };
    
    const columns = useMemo(() => [
        {
            header: 'Course Details',
            accessorKey: 'title',
            cell: ({ row }) => {
                const c = row.original || {};
                
                // Safe thumbnail
                let thumbSrc = null;
                if (c.thumbnail) {
                    const path = typeof c.thumbnail === 'object' 
                        ? (c.thumbnail.url || c.thumbnail.filename || '') 
                        : c.thumbnail;

                    if (path) {
                        if (path.startsWith('http')) {
                            thumbSrc = path;
                        } else if (path.startsWith('/')) {
                            thumbSrc = `${API_URL}${path}`;
                        } else {
                            thumbSrc = `${API_URL}/uploads/thumbnails/${path}`;
                        }
                    }
                }

                const titleText = getLangValue(c.title, 'en') || 'No Title';

                // Safe category
                let categoryDisplay = 'Uncategorized';
                if (c.category) {
                    if (typeof c.category === 'object' && c.category !== null) {
                        categoryDisplay = c.category.name || getLangValue(c.category, 'en') || 'Uncategorized';
                    } else if (typeof c.category === 'string') {
                        categoryDisplay = c.category;
                    } else {
                        categoryDisplay = getLangValue(c.category, 'en') || 'Uncategorized';
                    }
                }

                return (
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-10 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center shrink-0">
                            {thumbSrc ? (
                                <img
                                    src={thumbSrc}
                                    alt={titleText}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            ) : (
                                <ImageIcon size={20} className="text-gray-300" />
                            )}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-900 leading-tight tracking-tight">
                                {titleText}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                                {c.language || '—'} • {categoryDisplay}
                            </span>
                        </div>
                    </div>
                );
            }
        },

        // Instructor column (already safe in your last version)
        {
            header: 'Instructor',
            accessorKey: 'instructor',
            cell: ({ row }) => {
                const inst = row.original?.instructor;
                if (!inst) return <span className="text-xs text-gray-400">No Instructor</span>;

                let name = 'Unknown';
                if (typeof inst === 'string') name = inst;
                else if (inst.name) {
                    name = typeof inst.name === 'string' ? inst.name : getLangValue(inst.name, 'en') || 'Unnamed';
                } else {
                    name = getLangValue(inst, 'en') || 'Unnamed';
                }

                return (
                    <div className="flex items-center gap-2">
                        {inst.avatar && (
                            <img src={inst.avatar} alt={name} className="w-6 h-6 rounded-full object-cover" 
                                 onError={(e) => e.target.style.display = 'none'} />
                        )}
                        <span className="text-xs font-bold text-gray-700">{name}</span>
                    </div>
                );
            }
        },

        // Duration, Price, Status, Actions — keep as they are (they look safe now)

        {
            header: 'Duration',
            accessorKey: 'duration',
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-700">
                        {row.original?.duration || 'N/A'}
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest mt-0.5">
                        Course Length
                    </span>
                </div>
            )
        },
        {
            header: 'Price',
            accessorKey: 'price',
            cell: ({ row }) => {
                const c = row.original || {};
                const priceValue = Number(c.price || 0);
                const discountedValue = Number(c.discountedPrice || 0);
                const hasDiscount = priceValue > 0 && discountedValue > 0 && discountedValue < priceValue;
                const discountPercentValue = hasDiscount
                    ? calcDiscountPercentFromPrices(priceValue, discountedValue)
                    : null;
                const displayPrice = hasDiscount ? discountedValue : (priceValue || '—');
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-black text-gray-900">
                            ₹{displayPrice}
                        </span>
                        {hasDiscount && (
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-gray-400 line-through font-bold">
                                    ₹{priceValue}
                                </span>
                                {discountPercentValue != null && (
                                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                                        {discountPercentValue}% off
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                );
            }
        },
        {
            header: 'Status',
            accessorKey: 'isActive',
            cell: ({ row }) => {
                const c = row.original || {};
                const isUpdating = updatingId === c._id;
                return (
                    <button
                        disabled={isUpdating || !hasPermission(user, 'courses:update')}
                        onClick={() => toggleStatus(c._id, !!c.isActive)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all 
                            ${c.isActive ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'} 
                            ${isUpdating || !hasPermission(user, 'courses:update') ? 'opacity-50 cursor-not-allowed' : ''} ${isUpdating ? 'animate-pulse' : ''}`}
                    >
                        {c.isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                );
            }
        },
        {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    {hasPermission(user, 'courses:update') && (
                        <button
                            onClick={() => handleOpenModal('edit', row.original)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        >
                            <Settings2 size={18} />
                        </button>
                    )}
                </div>
            )
        }
    ], [updatingId, API_URL]);

    // Table
    const table = useReactTable({
        data: courses,                    // ← must be array (your fetch already does this)
        columns,
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, columnId, filterValue) => {
            const value = (filterValue || '').toLowerCase().trim();
            if (!value) return true;
            const course = row.original || {};
            return (
                getLangValue(course.title, 'en').toLowerCase().includes(value) ||
                getLangValue(course.description, 'en').toLowerCase().includes(value) ||
                getLangValue(course.category, 'en').toLowerCase().includes(value) ||
                getLangValue(course.instructor, 'en').toLowerCase().includes(value)
            );
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } }
    });

    const handleThumbnailUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingThumbnail(true);

        try {
            const uploadPayload = new FormData();
            uploadPayload.append('file', file);

            const res = await api.post('/admin/media/upload', uploadPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            console.log('Full upload response:', res.data);

            const uploaded = res.data.data || res.data;

            let previewUrl = URL.createObjectURL(file);

            if (uploaded?.fullUrl) {
                previewUrl = uploaded.fullUrl;
            } else if (uploaded?.url) {
                const cleanUrl = uploaded.url.startsWith('/') ? uploaded.url : `/${uploaded.url}`;
                previewUrl = `${API_URL}${cleanUrl}`;
            }

            setFormData(prev => ({
                ...prev,
                thumbnail: uploaded._id || uploaded.filename || null,
                thumbnailPreviewUrl: previewUrl.startsWith('https://') || previewUrl.startsWith('http://')
                    ? previewUrl
                    : `${API_URL}${previewUrl.startsWith('/') ? '' : '/'}${previewUrl}`
            }));
        } catch (err) {
            console.error('Upload error:', err);
            alert('Upload failed: ' + (err.response?.data?.message || err.message));
        } finally {
            setUploadingThumbnail(false);
        }
    };

    

    return (
        <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <button onClick={fetchCourses} className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {hasPermission(user, 'courses:create') && (
                        <button onClick={() => handleOpenModal('create')} className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200">
                            <Plus size={18} strokeWidth={3} /> Create Course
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
                            placeholder="Search courses..."
                            className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-4xl outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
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
                                        <th key={header.id} className="px-10 py-7 text-left group/th cursor-pointer select-none" onClick={header.column.getToggleSortingHandler()}>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover/th:text-gray-900 transition-colors">
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </span>
                                                {header.column.getIsSorted() && (header.column.getIsSorted() === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan="6" className="px-10 py-20 text-center text-gray-400">Loading...</td></tr>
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
                                <tr><td colSpan="6" className="px-10 py-40 text-center"><h3 className="text-xl font-black text-gray-900">No courses found</h3></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 md:p-6 overflow-hidden">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg"><Briefcase size={28} /></div>
                                    <div>
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{modalMode === 'create' ? 'Create New Course' : 'Edit Course'}</h2>
                                    </div>
                                </div>
                                <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={24} /></button>
                            </div>

                            {/* Language switcher added here */}
                         <div className="px-8 py-4 bg-gray-50 border-b flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Globe size={18} className="text-gray-600" />
                                    <span className="text-sm font-bold text-gray-700">Content Language</span>
                                </div>
                                <div className="flex gap-2">
                                    {LANGUAGES.map((lang) => (
                                        <LangTab key={lang.code} lang={lang} />
                                    ))}
                                </div>
                            </div>

                            <div className="flex border-b border-gray-50 px-8 bg-gray-50/10 gap-4 overflow-x-auto">
                                {[
                                    { id: 'basic', label: 'Basic Info', icon: PencilLine },
                                    { id: 'details', label: 'Details & Lists', icon: FileText },
                                    { id: 'lectures', label: 'Lectures', icon: Video },
                                    { id: 'instructor', label: 'Instructor', icon: User }
                                ].map(tab => (
                                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-6 py-5 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'text-gray-900' : 'text-gray-400'}`}>
                                        <tab.icon size={16} /> {tab.label}
                                        {activeTab === tab.id && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900" />}
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-8">
                                {activeTab === 'basic' && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                           <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title *</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                   value={formData.title?.[activeLang] ?? ''}
                                                    onChange={(e) => updateTopLevelLang('title', e.target.value)}
                                                    required
                                                    placeholder={`Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subtitle</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                    value={formData.subtitle?.[activeLang] ?? ''}
                                                    onChange={(e) => updateTopLevelLang('subtitle', e.target.value)}
                                                    placeholder={`Subtitle in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                />
                                            </div>

                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
                                                <textarea
                                                    rows={4}
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all resize-y"
                                                    value={formData.description?.[activeLang] ?? ''}
                                                    onChange={(e) => updateTopLevelLang('description', e.target.value)}
                                                    placeholder={`Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                />
                                            </div> 
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category *</label>
                                                <select
    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
    value={formData.category}
    onChange={e => setFormData({ ...formData, category: e.target.value })}
    required
>
    <option value="">Select Category</option>
    {categories.map(cat => {
        const displayName = 
            typeof cat.name === 'string' 
                ? cat.name 
                : getLangValue(cat.name, 'en') || 'Unnamed Category';

        return (
            <option key={cat._id} value={cat._id}>
                {displayName}
            </option>
        );
    })}
</select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Level</label>
                                                <select className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value })}>
                                                    <option value="beginner">Beginner</option>
                                                    <option value="intermediate">Intermediate</option>
                                                    <option value="advanced">Advanced</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Language</label>
                                                <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.language} onChange={e => setFormData({ ...formData, language: e.target.value })} />
                                            </div>
                                            <div className="space-y-2 md:col-span-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Duration</label>
                                                <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" placeholder="e.g. 4 Weeks, 10 Days" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price *</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
                                                    value={formData.price}
                                                    onChange={e => {
                                                        const nextPrice = e.target.value;
                                                        setFormData(prev => {
                                                            const next = { ...prev, price: nextPrice };
                                                            const priceValue = Number(nextPrice) || 0;
                                                            if (priceValue <= 0) {
                                                                next.discountedPrice = '';
                                                                next.discountPercent = '';
                                                                return next;
                                                            }
                                                            const percentValue = toNumberOrNull(prev.discountPercent);
                                                            if (percentValue != null && percentValue > 0) {
                                                                const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
                                                                next.discountedPrice = computed != null ? String(computed) : '';
                                                            } else {
                                                                const discountedValue = toNumberOrNull(prev.discountedPrice);
                                                                if (discountedValue != null) {
                                                                    const percent = calcDiscountPercentFromPrices(priceValue, discountedValue);
                                                                    next.discountPercent = percent != null ? String(percent) : '';
                                                                }
                                                                if (discountedValue != null && discountedValue >= priceValue) {
                                                                    next.discountedPrice = '';
                                                                    next.discountPercent = '';
                                                                }
                                                            }
                                                            return next;
                                                        });
                                                    }}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discount (%)</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
                                                    value={formData.discountPercent}
                                                    onChange={e => {
                                                        const nextPercent = e.target.value;
                                                        setFormData(prev => {
                                                            const next = { ...prev, discountPercent: nextPercent };
                                                            const priceValue = Number(prev.price) || 0;
                                                            if (priceValue <= 0) {
                                                                next.discountedPrice = '';
                                                                next.discountPercent = '';
                                                                return next;
                                                            }
                                                            const percentValue = toNumberOrNull(nextPercent);
                                                            if (percentValue != null && percentValue > 0) {
                                                                const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
                                                                next.discountedPrice = computed != null ? String(computed) : '';
                                                            } else {
                                                                next.discountedPrice = '';
                                                            }
                                                            return next;
                                                        });
                                                    }}
                                                    placeholder="e.g. 10"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discounted Price</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
                                                    value={formData.discountedPrice}
                                                    onChange={e => {
                                                        const nextDiscounted = e.target.value;
                                                        setFormData(prev => {
                                                            const next = { ...prev, discountedPrice: nextDiscounted };
                                                            const priceValue = Number(prev.price) || 0;
                                                            if (priceValue <= 0) {
                                                                next.discountedPrice = '';
                                                                next.discountPercent = '';
                                                                return next;
                                                            }
                                                            const discountedValue = toNumberOrNull(nextDiscounted);
                                                            const percent = discountedValue != null
                                                                ? calcDiscountPercentFromPrices(priceValue, discountedValue)
                                                                : null;
                                                            next.discountPercent = percent != null ? String(percent) : '';
                                                            if (discountedValue != null && discountedValue >= priceValue) {
                                                                next.discountPercent = '';
                                                            }
                                                            return next;
                                                        });
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Thumbnail */}
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail</label>

                                            {formData.thumbnailPreviewUrl && (
                                                <div className="mb-4">
                                                    <p className="text-xs text-gray-500 font-bold mb-2">Selected Thumbnail:</p>
                                                    <img
                                                        src={formData.thumbnailPreviewUrl}
                                                        alt="Thumbnail preview"
                                                        className="h-48 w-auto rounded-2xl object-cover border border-gray-100 shadow-md"
                                                        onError={(e) => {
                                                            console.error('Image failed to load from:', formData.thumbnailPreviewUrl);
                                                            e.target.onerror = null;
                                                            e.target.src = "";
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            <div className="flex flex-col gap-3">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleThumbnailUpload}
                                                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold text-sm file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-gray-900 file:text-white hover:file:bg-gray-800 cursor-pointer"
                                                    disabled={uploadingThumbnail}
                                                />

                                                {uploadingThumbnail && (
                                                    <p className="text-xs text-indigo-600 font-bold">Uploading thumbnail...</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                    {activeTab === "details" && (
                                    <div className="space-y-8">
                                        {["whatYouWillLearn", "benefits", "whoIsThisFor"].map((field) => (
                                            <div key={field} className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <label className="text-sm font-black text-gray-700 uppercase tracking-wide">
                                                        {field.replace(/([A-Z])/g, " $1")}
                                                    </label>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                [field]: [...prev[field], { en: "", hi: "", gu: "" }],
                                                            }))
                                                        }
                                                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
                                                    >
                                                        + Add Item
                                                    </button>
                                                </div>

                                                {formData[field].map((item, idx) => (
                                                    <div key={`${field}-${idx}`} className="flex gap-3 items-center">
                                                        <input
                                                            type="text"
                                                            className="flex-1 px-5 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
                                                          value={item?.[activeLang] ?? ''}
                                                            onChange={(e) => updateArrayLangItem(field, idx, e.target.value)}
                                                            placeholder={`Enter in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setFormData((prev) => ({
                                                                    ...prev,
                                                                    [field]: prev[field].filter((_, i) => i !== idx),
                                                                }))
                                                            }
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}

                              {activeTab === 'lectures' && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-bold">Course Sections</h3>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({
                                                    ...formData,
                                                    sections: [...formData.sections, {
                                                        title: { en: '', hi: '', gu: '' },
                                                        order: formData.sections.length + 1,
                                                        lectures: []
                                                    }]
                                                })}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                                            >
                                                + Add Section
                                            </button>
                                        </div>

                                        {formData.sections.map((section, sectionIndex) => (
                                            <div key={`section-${sectionIndex}`} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                                                <div className="flex justify-between items-center gap-4 mb-4">
                                                    <input
                                                      type="text"
                                                      placeholder={`Section Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                      value={section.title?.[activeLang] || ''}
                                                      onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
                                                      className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-400 outline-none"
                                                    />
                                                    {hasPermission(user, 'courses:delete') && (
                                                        <button
                                                          type="button"
                                                          onClick={() => {
                                                            const sections = formData.sections.filter((_, i) => i !== sectionIndex);
                                                            setFormData({ ...formData, sections });
                                                          }}
                                                          className="px-3 py-1 text-red-600 bg-red-50 rounded-lg text-xs"
                                                        >Delete Section</button>
                                                    )}
                                                </div>

                                                <div className="mb-3 text-xs text-gray-500 font-bold">Lectures in this Section</div>

                                                {section.lectures?.map((lec, lecIdx) => (
                                                    <div key={`sec-${sectionIndex}-lec-${lecIdx}`} className="mb-3 p-3 rounded-xl border border-gray-200 bg-gray-50">
                                                        <div className="flex items-center justify-between gap-2 mb-2">
                                                            <span className="text-xs font-black">Lecture {lecIdx + 1}</span>
                                                            {hasPermission(user, 'courses:delete') && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const sections = [...formData.sections];
                                                                        sections[sectionIndex].lectures = sections[sectionIndex].lectures.filter((_, i) => i !== lecIdx);
                                                                        setFormData({ ...formData, sections });
                                                                    }}
                                                                    className="text-red-600 text-xs"
                                                                >Remove</button>
                                                            )}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                            className="w-full mb-2 px-3 py-2 text-sm border border-gray-200 rounded-lg"
                                                            value={(lec.title && lec.title[activeLang]) || ''}
                                                            onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'title', e.target.value)}
                                                        />
                                                        <textarea
                                                            rows={2}
                                                            placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
                                                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
                                                            value={(lec.description && lec.description[activeLang]) || ''}
                                                            onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'description', e.target.value)}
                                                        />

                                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openLibrary('video', lecIdx, sectionIndex)}
                                                                className="p-2 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-bold hover:bg-indigo-100"
                                                            >
                                                                {lec.videoDisplayName ? '✓ Video Selected' : 'Select Video'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openLibrary('pdf', lecIdx, sectionIndex)}
                                                                className="p-2 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-bold hover:bg-blue-100"
                                                            >
                                                                {getLangValue(lec.pdfDisplayName, activeLang) ? `✓ PDF (${activeLang.toUpperCase()})` : `Select PDF (${activeLang.toUpperCase()})`}
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const sections = [...formData.sections];
                                                        const sectionItem = sections[sectionIndex] || { lectures: [] };
                                                        sectionItem.lectures = [...(sectionItem.lectures || []), {
                                                            title: { en: '', hi: '', gu: '' },
                                                            description: { en: '', hi: '', gu: '' },
                                                            duration: '',
                                                            video: null,
                                                            pdf: { en: null, hi: null, gu: null },
                                                            exam: null,
                                                            whatsappGroupLink: '',
                                                            isActive: true,
                                                            order: (sectionItem.lectures?.length || 0) + 1
                                                        }];
                                                        sections[sectionIndex] = sectionItem;
                                                        setFormData({ ...formData, sections });
                                                    }}
                                                    className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold"
                                                >+ Add Lecture in Section</button>
                                            </div>
                                        ))}

                                        <div className="flex justify-between items-center">
                                            <h3 className="font-bold">Flat Lecture List (backward compatible)</h3>
                                            <button type="button" onClick={() => setFormData({ ...formData, lectures: [...formData.lectures, { title: { en: '', hi: '', gu: '' }, description: { en: '', hi: '', gu: '' }, duration: '', video: null, pdf: { en: null, hi: null, gu: null }, exam: null, whatsappGroupLink: '', isActive: true }] })} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">+ Add Lecture/Exam Slot</button>
                                        </div>

                                        {formData.lectures.map((lec, index) => (
                                            <div key={index} className="p-5 bg-gray-50 rounded-2xl border border-gray-200 space-y-5 shadow-sm">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-black text-gray-500 text-sm">Item {index + 1}</span>
                                                    {hasPermission(user, 'courses:delete') && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const updated = formData.lectures.filter((_, i) => i !== index);
                                                                setFormData({ ...formData, lectures: updated });
                                                            }}
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    )}
                                                </div>

                                                <input
                                                    type="text"
                                                    placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label} *`}
                                                    className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
                                                    value={getLangValue(lec.title,activeLang)}
                                                    onChange={(e) => updateLectureLangField(index, 'title', e.target.value)}
                                                    required
                                                />

                                                <textarea
                                                    placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label} (optional)`}
                                                    className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium resize-y min-h-[80px]"
                                                    value={getLangValue(lec.description,activeLang)}
                                                    onChange={(e) => updateLectureLangField(index, 'description', e.target.value)}
                                                />

                                               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Duration</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 45 min"
                                                            className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
                                                            value={lec.duration}
                                                            onChange={e => {
                                                                const list = [...formData.lectures];
                                                                list[index].duration = e.target.value;
                                                                setFormData({ ...formData, lectures: list });
                                                            }}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">WhatsApp Group Link</label>
                                                        <input
                                                            type="url"
                                                            placeholder="optional link"
                                                            className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
                                                            value={lec.whatsappGroupLink || ''}
                                                            onChange={e => {
                                                                const list = [...formData.lectures];
                                                                list[index].whatsappGroupLink = e.target.value;
                                                                setFormData({ ...formData, lectures: list });
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                                    {/* Video */}
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-500">Video</label>
                                                        <button
                                                            type="button"
                                                            onClick={() => openLibrary('video', index)}
                                                            className="w-full p-3 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 transition"
                                                        >
                                                            Select Video
                                                        </button>
                                                        {lec.videoDisplayName && (
                                                            <div className="mt-2 text-xs text-green-700 bg-green-50 p-2 rounded-lg">
                                                                ✓ {lec.videoDisplayName}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* PDF */}
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-500">PDF Notes ({LANGUAGES.find(l => l.code === activeLang)?.label})</label>
                                                        <button
                                                            type="button"
                                                            onClick={() => openLibrary('pdf', index)}
                                                            className="w-full p-3 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition"
                                                        >
                                                            Select PDF ({LANGUAGES.find(l => l.code === activeLang)?.label})
                                                        </button>
                                                        {getLangValue(lec.pdfDisplayName, activeLang) && (
                                                            <div className="mt-2 text-xs text-blue-700 bg-blue-50 p-2 rounded-lg break-all">
                                                                ✓ {getLangValue(lec.pdfDisplayName, activeLang)}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Exam Dropdown */}
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-500">Exam / Quiz</label>
                                                        <select

                                                            onChange={(e) => {
                                                                const list = [...formData.lectures];
                                                                list[index].exam = e.target.value || null;
                                                                const selectedExam = examsList.find(ex => ex._id === e.target.value);
                                                                if (selectedExam) {
                                                                    list[index].examPreviewTitle = getLangValue(selectedExam.title) || 'Untitled';
                                                                } else {
                                                                    list[index].examPreviewTitle = null;
                                                                }
                                                                setFormData({ ...formData, lectures: list });
                                                            }}
                                                        >
                                                            <option value="">No Exam Assigned</option>
                                                            {examsList.map((exam) => (
                                                                <option key={exam._id} value={exam._id}>
                                                                    {getLangValue(exam.title) || 'Untitled Exam'}
                                                                    {exam.startDate && exam.endDate
                                                                        ? ` (${Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / 60000)} min)`
                                                                        : ''}
                                                                    {exam.totalMarks ? ` • ${exam.totalMarks} marks` : ''}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        {lec.examPreviewTitle && (
                                                            <div className="mt-2 text-xs text-purple-700 bg-purple-50 p-2 rounded-lg">
                                                                ✓ {lec.examPreviewTitle}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 pt-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={lec.isActive !== false}
                                                        onChange={e => {
                                                            const list = [...formData.lectures];
                                                            list[index].isActive = e.target.checked;
                                                            setFormData({ ...formData, lectures: list });
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 rounded"
                                                    />
                                                    <span className="text-sm text-gray-600">Active</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'instructor' && (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                                        <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
        Select Instructor
    </label>
    <select
        className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
        value={formData.instructor}
        onChange={e => setFormData({ ...formData, instructor: e.target.value })}
        required
    >
        <option value="">Choose an Instructor</option>
        {teamMembers.map(member => {
            // Safety: handle both string and object cases
            const displayName =
                typeof member.name === 'string'
                    ? member.name
                    : getLangValue(member.name, 'en') || 'Unnamed Instructor';

            const designationDisplay =
                typeof member.designation === 'string'
                    ? member.designation
                    : getLangValue(member.designation, 'en') || '—';

            return (
                <option key={member._id} value={member._id}>
                    {displayName} ({designationDisplay})
                </option>
            );
        })}
    </select>
</div>
                                    </div>
                                )}

                               <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
                      className={`w-10 h-6 p-1 rounded-full relative transition-colors ${
                        formData.isActive ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 bg-white rounded-full transition-all ${
                          formData.isActive ? 'translate-x-4' : ''
                        }`}
                      />
                    </button>
                    <span className="text-xs font-bold">{formData.isActive ? 'Active' : 'Draft'}</span>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : modalMode === 'create' ? 'Create Course' : 'Save Changes'}
                  </button>
                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Media Library Modal */}
            <AnimatePresence>
                {showLibrary && (
                    <div className="fixed inset-0 z-110 flex items-center justify-center p-4 md:p-6 overflow-hidden">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLibrary(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[85vh]">
                            <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                                <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Select {libraryType.toUpperCase()}</h2>
                                <button onClick={() => setShowLibrary(false)} className="p-2 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={20} /></button>
                            </div>
                            <div className="flex-1 overflow-hidden p-6">
                                <MediaLibrary type={libraryType} onSelect={handleLibrarySelect} />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
            `}} />
        </div>
    );
};

export default AdminCourses;



// import React, { useState, useEffect, useMemo } from 'react';
// import api from '../../services/api';
// import {
//     Search,
//     RefreshCcw,
//     Plus,
//     Briefcase,
//     CheckCircle2,
//     XCircle,
//     ChevronUp,
//     ChevronDown,
//     Settings2,
//     PencilLine,
//     Trash2,
//     FileText,
//     Video,
//     User,
//     Image as ImageIcon,
//     Globe,
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//     useReactTable,
//     getCoreRowModel,
//     flexRender,
//     getFilteredRowModel,
//     getSortedRowModel,
//     getPaginationRowModel,
// } from '@tanstack/react-table';
// import MediaLibrary from '../../components/admin/MediaLibrary';
// import { useAuth } from '../../context/AuthContext';
// import { hasPermission } from '../../utils/permissions';

// const API_URL = import.meta.env.VITE_API_URL;

// const LANGUAGES = [
//   { code: "en", label: "English", short: "EN" },
//   { code: "hi", label: "हिन्दी", short: "HI" },
//   { code: "gu", label: "ગુજરાતી", short: "GU" },
// ];

// const AdminCourses = () => {
//   const { user } = useAuth();
//   const [courses, setCourses] = useState([]);
//     const [categories, setCategories] = useState([]);
//     const [teamMembers, setTeamMembers] = useState([]);
//     const [examsList, setExamsList] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [globalFilter, setGlobalFilter] = useState('');
//     const [selectedCourse, setSelectedCourse] = useState(null);
//     const [showModal, setShowModal] = useState(false);
//     const [modalMode, setModalMode] = useState('create');
//     const [activeTab, setActiveTab] = useState('basic');
//     const [updatingId, setUpdatingId] = useState(null);

//     const [tableLang, setTableLang] = useState('en');
//     const [activeLang, setActiveLang] = useState('en');

//     const [showLibrary, setShowLibrary] = useState(false);
//     const [libraryType, setLibraryType] = useState('video');
//     const [targetLectureIndex, setTargetLectureIndex] = useState(null);
//     const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

//   const initialFormState = {
//         title: { en: '', hi: '', gu: '' },
//         subtitle: { en: '', hi: '', gu: '' },
//         description: { en: '', hi: '', gu: '' },
//         category: '',
//         instructor: '',
//         level: 'beginner',
//         language: 'English',
//         price: '',
//         discountedPrice: '',
//         discountPercent: '',
//         duration: '',
//         whatYouWillLearn: [{ en: '', hi: '', gu: '' }],
//         benefits: [{ en: '', hi: '', gu: '' }],
//         whoIsThisFor: [{ en: '', hi: '', gu: '' }],
//         thumbnail: null,
//         thumbnailPreviewUrl: null,
//         sections: [],
//         lectures: [],
//         isActive: true
//     };

//   const [formData, setFormData] = useState(initialFormState);

//     const getThumbnailPreviewUrl = (thumbnailData) => {
//         if (!thumbnailData) return null;

//         let path = '';

//         if (typeof thumbnailData === 'string') {
//             path = thumbnailData;
//         } else if (typeof thumbnailData === 'object' && thumbnailData !== null) {
//             path = thumbnailData.url || thumbnailData.filename || thumbnailData._id || '';
//         }

//         if (!path) return null;

//         let fullUrl;

//         if (path.startsWith('https://') || path.startsWith('http://')) {
//             fullUrl = path;
//         }
//         else if (path.includes('/uploads/thumbnails/') || path.includes('/thumbnails/')) {
//             fullUrl = `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
//         }
//         else if (path.startsWith('/')) {
//             fullUrl = `${API_URL}${path}`;
//         }
//         else {
//             fullUrl = `${API_URL}/uploads/thumbnails/${path}`;
//         }

//         return fullUrl;
//     };

// const getLangValue = (obj, lang = 'en') => {
//     if (!obj) return '';
//     if (typeof obj === 'string') return obj;
//     if (typeof obj === 'object') {
//         return obj[lang] || obj.en || obj[Object.keys(obj)[0]] || '';
//     }
//     return String(obj);
// };

// const toNumberOrNull = (value) => {
//     if (value === '' || value === null || value === undefined) return null;
//     const n = Number(value);
//     return Number.isFinite(n) ? n : null;
// };

// const roundInr = (value) => Math.round(value);

// const calcDiscountedPriceFromPercent = (price, percent) => {
//     const p = Number(price) || 0;
//     const d = Number(percent) || 0;
//     if (p <= 0 || d <= 0) return null;
//     const clamped = Math.min(100, Math.max(0, d));
//     const discounted = p - (p * clamped) / 100;
//     const rounded = roundInr(discounted);
//     return Math.max(0, rounded);
// };

// const calcDiscountPercentFromPrices = (price, discountedPrice) => {
//     const p = Number(price) || 0;
//     const dp = Number(discountedPrice) || 0;
//     if (p <= 0 || dp <= 0 || dp >= p) return null;
//     return Math.round(((p - dp) / p) * 100);
// };

// const updateTopLevelLang = (field, value) => {
//     setFormData(prev => {
//         // Make sure we never lose other languages
//         const current = prev[field] || { en: '', hi: '', gu: '' };
//         return {
//             ...prev,
//             [field]: {
//                 ...current,
//                 [activeLang]: value
//             }
//         };
//     });
// };

// const updateArrayLangItem = (field, index, value) => {
//         setFormData((prev) => {
//             const arr = [...prev[field]];
//             arr[index] = { ...arr[index], [activeLang]: value };
//             return { ...prev, [field]: arr };
//         });
//     };

//   const updateLectureLangField = (index, subField, value) => {
//         setFormData((prev) => {
//             const lectures = [...prev.lectures];
//             lectures[index] = {
//                 ...lectures[index],
//                 [subField]: { ...lectures[index][subField], [activeLang]: value },
//             };
//             return { ...prev, lectures };
//         });
//     };

// const updateSectionTitle = (sectionIndex, value) => {
//         setFormData((prev) => {
//             const sections = [...prev.sections];
//             const section = sections[sectionIndex] || { title: { en:'', hi:'', gu:'' }, lectures: [] };
//             section.title = { ...section.title, [activeLang]: value };
//             sections[sectionIndex] = section;
//             return { ...prev, sections };
//         });
//     };

// const updateSectionLectureLangField = (sectionIndex, lectureIndex, subField, value) => {
//         setFormData((prev) => {
//             const sections = [...prev.sections];
//             const section = sections[sectionIndex] || { lectures: [] };
//             const lectures = section.lectures ? [...section.lectures] : [];
//             const lecture = lectures[lectureIndex] || { title:{en:'',hi:'',gu:''}, description:{en:'',hi:'',gu:''} };
//             lecture[subField] = { ...lecture[subField], [activeLang]: value };
//             lectures[lectureIndex] = lecture;
//             sections[sectionIndex] = { ...section, lectures };
//             return { ...prev, sections };
//         });
//     };

//  useEffect(() => {
//         fetchCourses();
//         fetchCategories();
//         fetchTeamMembers();
//         fetchExams();
//     }, []);

//  const fetchCourses = async () => {
//         setLoading(true);
//         try {
//             const response = await api.get('/admin/courses/all');
//             setCourses(response.data.data || []);
//             console.log('API Response:', response?.data);
// console.log('Setting courses to:', response?.data?.data || []);
//         } catch (error) {
//             console.error('Failed to fetch courses:', error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const fetchCategories = async () => {
//         try {
//             const response = await api.get('/admin/categories');
//             setCategories(response.data.data || []);
//         } catch (error) {
//             console.error('Failed to fetch categories:', error);
//         }
//     };

//     const fetchTeamMembers = async () => {
//         try {
//             const response = await api.get('/admin/team');
//             setTeamMembers(Array.isArray(response.data) ? response.data : response.data.data || []);
//         } catch (error) {
//             console.error('Failed to fetch team members:', error);
//             setTeamMembers([]);
//         }
//     };

//     const fetchExams = async () => {
//         try {
//             const response = await api.get('/admin/exams');
//             setExamsList(response.data.data || []);
//         } catch (error) {
//             console.error('Failed to fetch exams for dropdown:', error);
//             setExamsList([]);
//         }
//     };

//   const handleLibrarySelect = (file) => {
//         if (!file?._id) {
//             alert("Selected media has no _id");
//             return;
//         }

//         const displayName = file.filename || (file.url ? file.url.split("/").pop() : "Untitled");

//         setFormData((prev) => {
//             if (targetLectureIndex === -1) {
//                 return {
//                     ...prev,
//                     thumbnail: file._id,
//                     thumbnailPreviewUrl: file.url || getThumbnailPreviewUrl(file),
//                 };
//             }

//             if (targetLectureIndex !== null) {
//                 const lectures = [...prev.lectures];
//                 if (libraryType === "video") {
//                     lectures[targetLectureIndex] = {
//                         ...lectures[targetLectureIndex],
//                         video: file._id,
//                         videoPreviewUrl: file.url,
//                         videoDisplayName: displayName,
//                     };
//                 } else if (libraryType === "pdf") {
//                     lectures[targetLectureIndex] = {
//                         ...lectures[targetLectureIndex],
//                         pdf: file._id,
//                         pdfPreviewUrl: file.url,
//                         pdfDisplayName: displayName,
//                     };
//                 }
//                 return { ...prev, lectures };
//             }

//             return prev;
//         });

//         setShowLibrary(false);
//         setTargetLectureIndex(null);
//     };

//    const openLibrary = (type, index = null) => {
//         setLibraryType(type);
//         setTargetLectureIndex(index);
//         setShowLibrary(true);
//     };

//    const handleOpenModal = (mode, course = null) => {
//         setModalMode(mode);
//         setActiveLang('en');

//         if (mode === 'edit' && course) {
//            const safeMulti = (val) => {
//     if (typeof val === 'object' && val !== null && ('en' in val || 'hi' in val || 'gu' in val)) {
//         return val;
//     }
//     return { en: val || '', hi: '', gu: '' };
// };

//             const priceValue = Number(course.price || 0);
//             const discountedValue = Number(course.discountedPrice || 0);
//             const discountPercentValue = calcDiscountPercentFromPrices(priceValue, discountedValue);

//             setFormData({
//                 title: safeMulti(course.title),
//                 subtitle: safeMulti(course.subtitle),
//                 description: safeMulti(course.description),
//                 category: course.category?._id || course.category || '',
//                 instructor: course.instructor?._id || course.instructor || '',
//                 level: course.level || 'beginner',
//                 language: course.language || 'English',
//                 price: course.price || '',
//                 discountedPrice: course.discountedPrice || '',
//                 discountPercent: discountPercentValue != null ? String(discountPercentValue) : '',
//                 duration: course.duration || '',
//                 whatYouWillLearn: Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0
//                     ? course.whatYouWillLearn.map(safeMulti)
//                     : [{ en: '', hi: '', gu: '' }],
//                 benefits: Array.isArray(course.benefits) && course.benefits.length > 0
//                     ? course.benefits.map(safeMulti)
//                     : [{ en: '', hi: '', gu: '' }],
//                 whoIsThisFor: Array.isArray(course.whoIsThisFor) && course.whoIsThisFor.length > 0
//                     ? course.whoIsThisFor.map(safeMulti)
//                     : [{ en: '', hi: '', gu: '' }],
//                 thumbnail: typeof course.thumbnail === 'object'
//                     ? course.thumbnail._id
//                     : course.thumbnail || null,
//                 thumbnailPreviewUrl: getThumbnailPreviewUrl(
//                     typeof course.thumbnail === 'object'
//                         ? course.thumbnail.url || course.thumbnail.filename
//                         : course.thumbnail
//                 ),
//                 sections: course.sections?.map((sec, secIdx) => ({
//                     title: safeMulti(sec.title),
//                     order: sec.order || secIdx + 1,
//                     lectures: Array.isArray(sec.lectures) ? sec.lectures.map((l, idx) => ({
//                         title: safeMulti(l.title),
//                         description: safeMulti(l.description),
//                         duration: l.duration || '',
//                         video: l.video?._id || l.video || null,
//                         pdf: l.pdf?._id || l.pdf || null,
//                         exam: l.exam?._id || l.exam || null,
//                         videoPreviewUrl: l.video?.url,
//                         pdfPreviewUrl: l.pdf?.url,
//                         examPreviewTitle: l.exam?.title?.en || null,
//                         videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
//                         pdfDisplayName: l.pdf?.filename || (l.pdf?.url?.split('/').pop() || null),
//                         whatsappGroupLink: l.whatsappGroupLink || '',
//                         isActive: l.isActive !== false,
//                         order: l.order || idx + 1
//                     })) : []
//                 })) || [],
//                 lectures: course.lectures?.map(l => ({
//                     title: safeMulti(l.title),
//                     description: safeMulti(l.description),
//                     duration: l.duration || '',
//                     video: l.video?._id || l.video || null,
//                     pdf: l.pdf?._id || l.pdf || null,
//                     exam: l.exam?._id || l.exam || null,
//                     videoPreviewUrl: l.video?.url,
//                     pdfPreviewUrl: l.pdf?.url,
//                     examPreviewTitle: l.exam?.title?.en || null,
//                     videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
//                     pdfDisplayName: l.pdf?.filename || (l.pdf?.url?.split('/').pop() || null),
//                     whatsappGroupLink: l.whatsappGroupLink || '',
//                     isActive: l.isActive !== false
//                 })) || [],
//                 isActive: course.isActive !== false
//             });
//             setSelectedCourse(course);
//         } else {
//             setFormData(initialFormState);
//         }
//         setActiveTab('basic');
//         setShowModal(true);
//     };
//     // ─── Language Tab Component ─────────────────────────────────

//  const LangTab = ({ lang }) => (
//         <button
//             type="button"
//             onClick={() => setActiveLang(lang.code)}
//             className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
//                 activeLang === lang.code
//                     ? "bg-indigo-600 text-white"
//                     : "bg-gray-200 text-gray-700 hover:bg-gray-300"
//             }`}
//         >
//             {lang.short}
//         </button>
//     );

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setLoading(true);

//         try {
//             const priceValue = Number(formData.price) || 0;
//             const discountedValueFromInput = toNumberOrNull(formData.discountedPrice);
//             const discountPercentValue = toNumberOrNull(formData.discountPercent);

//             let finalDiscountedPrice = discountedValueFromInput;
//             if ((finalDiscountedPrice === null || finalDiscountedPrice === undefined) && discountPercentValue != null) {
//                 finalDiscountedPrice = calcDiscountedPriceFromPercent(priceValue, discountPercentValue);
//             }

//             // Normalize invalid discounts → remove discount
//             if (
//                 finalDiscountedPrice == null ||
//                 !Number.isFinite(finalDiscountedPrice) ||
//                 finalDiscountedPrice <= 0 ||
//                 finalDiscountedPrice >= priceValue
//             ) {
//                 finalDiscountedPrice = undefined;
//             }

//             const payload = {
//                 title: formData.title,
//                 subtitle: formData.subtitle,
//                 description: formData.description,
//                 category: formData.category,
//                 instructor: formData.instructor,
//                 level: formData.level,
//                 language: formData.language,
//                 price: priceValue,
//                 discountedPrice: finalDiscountedPrice,
//                 duration: formData.duration?.trim() || undefined,
//                 whatYouWillLearn: formData.whatYouWillLearn
//                     .map(item => ({
//                         en: (item.en || '').trim(),
//                         hi: (item.hi || '').trim(),
//                         gu: (item.gu || '').trim()
//                     }))
//                     .filter(item => item.en || item.hi || item.gu),
//                 benefits: formData.benefits
//                     .map(item => ({
//                         en: (item.en || '').trim(),
//                         hi: (item.hi || '').trim(),
//                         gu: (item.gu || '').trim()
//                     }))
//                     .filter(item => item.en || item.hi || item.gu),
//                 whoIsThisFor: formData.whoIsThisFor
//                     .map(item => ({
//                         en: (item.en || '').trim(),
//                         hi: (item.hi || '').trim(),
//                         gu: (item.gu || '').trim()
//                     }))
//                     .filter(item => item.en || item.hi || item.gu),
//                 sections: formData.sections.map(section => ({
//                     title: section.title,
//                     order: section.order,
//                     lectures: section.lectures?.map(lec => ({
//                         title: lec.title,
//                         description: lec.description,
//                         duration: lec.duration?.trim() || undefined,
//                         video: lec.video || undefined,
//                         pdf: lec.pdf || undefined,
//                         exam: lec.exam || undefined,
//                         whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
//                         isActive: lec.isActive !== false,
//                         order: lec.order
//                     })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu)
//                 })).filter(section => section.title?.en || section.title?.hi || section.title?.gu),
//                 lectures: formData.lectures.map(lec => ({
//                     title: lec.title,
//                     description: lec.description,
//                     duration: lec.duration?.trim() || undefined,
//                     video: lec.video || undefined,
//                     pdf: lec.pdf || undefined,
//                     exam: lec.exam || undefined,
//                     whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
//                     isActive: lec.isActive !== false
//                 })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu),
//                 isActive: formData.isActive
//             };
//             if (formData.thumbnail) {
//                 payload.thumbnail = formData.thumbnail;
//             }

//             if (modalMode === 'create') {
//                 await api.post('/admin/courses', payload);
//             } else {
//                 await api.patch(`/admin/courses/${selectedCourse._id}`, payload);
//             }

//             await fetchCourses();
//             setShowModal(false);
//         } catch (error) {
//             console.error('Failed to save course:', error);
//             alert('Failed to save course.\n' + (error.response?.data?.message || error.message));
//         } finally {
//             setLoading(false);
//         }
//     };

//  const toggleStatus = async (id, currentStatus) => {
//         setUpdatingId(id);
//         try {
//             await api.patch(`/admin/courses/${id}`, { isActive: !currentStatus });
//             setCourses(prev => prev.map(c => c._id === id ? { ...c, isActive: !currentStatus } : c));
//         } catch (error) {
//             console.error('Failed to toggle status:', error);
//         } finally {
//             setUpdatingId(null);
//         }
//     };

// const deleteCourse = async (id) => {
//         if (!window.confirm('Are you sure you want to delete this course?')) return;
//         try {
//             await api.delete(`/admin/courses/${id}`);
//             setCourses(prev => prev.filter(c => c._id !== id));
//         } catch (error) {
//             console.error('Failed to delete course:', error);
//         }
//     };
    
//     const columns = useMemo(() => [
//         {
//             header: 'Course Details',
//             accessorKey: 'title',
//             cell: ({ row }) => {
//                 const c = row.original || {};
                
//                 // Safe thumbnail
//                 let thumbSrc = null;
//                 if (c.thumbnail) {
//                     const path = typeof c.thumbnail === 'object' 
//                         ? (c.thumbnail.url || c.thumbnail.filename || '') 
//                         : c.thumbnail;

//                     if (path) {
//                         if (path.startsWith('http')) {
//                             thumbSrc = path;
//                         } else if (path.startsWith('/')) {
//                             thumbSrc = `${API_URL}${path}`;
//                         } else {
//                             thumbSrc = `${API_URL}/uploads/thumbnails/${path}`;
//                         }
//                     }
//                 }

//                 const titleText = getLangValue(c.title, 'en') || 'No Title';

//                 // Safe category
//                 let categoryDisplay = 'Uncategorized';
//                 if (c.category) {
//                     if (typeof c.category === 'object' && c.category !== null) {
//                         categoryDisplay = c.category.name || getLangValue(c.category, 'en') || 'Uncategorized';
//                     } else if (typeof c.category === 'string') {
//                         categoryDisplay = c.category;
//                     } else {
//                         categoryDisplay = getLangValue(c.category, 'en') || 'Uncategorized';
//                     }
//                 }

//                 return (
//                     <div className="flex items-center gap-4">
//                         <div className="w-16 h-10 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center shrink-0">
//                             {thumbSrc ? (
//                                 <img
//                                     src={thumbSrc}
//                                     alt={titleText}
//                                     className="w-full h-full object-cover"
//                                     loading="lazy"
//                                     onError={(e) => { e.target.style.display = 'none'; }}
//                                 />
//                             ) : (
//                                 <ImageIcon size={20} className="text-gray-300" />
//                             )}
//                         </div>
//                         <div className="flex flex-col">
//                             <span className="text-sm font-black text-gray-900 leading-tight tracking-tight">
//                                 {titleText}
//                             </span>
//                             <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
//                                 {c.language || '—'} • {categoryDisplay}
//                             </span>
//                         </div>
//                     </div>
//                 );
//             }
//         },

//         // Instructor column (already safe in your last version)
//         {
//             header: 'Instructor',
//             accessorKey: 'instructor',
//             cell: ({ row }) => {
//                 const inst = row.original?.instructor;
//                 if (!inst) return <span className="text-xs text-gray-400">No Instructor</span>;

//                 let name = 'Unknown';
//                 if (typeof inst === 'string') name = inst;
//                 else if (inst.name) {
//                     name = typeof inst.name === 'string' ? inst.name : getLangValue(inst.name, 'en') || 'Unnamed';
//                 } else {
//                     name = getLangValue(inst, 'en') || 'Unnamed';
//                 }

//                 return (
//                     <div className="flex items-center gap-2">
//                         {inst.avatar && (
//                             <img src={inst.avatar} alt={name} className="w-6 h-6 rounded-full object-cover" 
//                                  onError={(e) => e.target.style.display = 'none'} />
//                         )}
//                         <span className="text-xs font-bold text-gray-700">{name}</span>
//                     </div>
//                 );
//             }
//         },

//         // Duration, Price, Status, Actions — keep as they are (they look safe now)

//         {
//             header: 'Duration',
//             accessorKey: 'duration',
//             cell: ({ row }) => (
//                 <div className="flex flex-col">
//                     <span className="text-xs font-bold text-gray-700">
//                         {row.original?.duration || 'N/A'}
//                     </span>
//                     <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest mt-0.5">
//                         Course Length
//                     </span>
//                 </div>
//             )
//         },
//         {
//             header: 'Price',
//             accessorKey: 'price',
//             cell: ({ row }) => {
//                 const c = row.original || {};
//                 const priceValue = Number(c.price || 0);
//                 const discountedValue = Number(c.discountedPrice || 0);
//                 const hasDiscount = priceValue > 0 && discountedValue > 0 && discountedValue < priceValue;
//                 const discountPercentValue = hasDiscount
//                     ? calcDiscountPercentFromPrices(priceValue, discountedValue)
//                     : null;
//                 const displayPrice = hasDiscount ? discountedValue : (priceValue || '—');
//                 return (
//                     <div className="flex flex-col">
//                         <span className="text-xs font-black text-gray-900">
//                             ₹{displayPrice}
//                         </span>
//                         {hasDiscount && (
//                             <div className="flex items-center gap-2 mt-0.5">
//                                 <span className="text-[10px] text-gray-400 line-through font-bold">
//                                     ₹{priceValue}
//                                 </span>
//                                 {discountPercentValue != null && (
//                                     <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
//                                         {discountPercentValue}% off
//                                     </span>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 );
//             }
//         },
//         {
//             header: 'Status',
//             accessorKey: 'isActive',
//             cell: ({ row }) => {
//                 const c = row.original || {};
//                 const isUpdating = updatingId === c._id;
//                 return (
//                     <button
//                         disabled={isUpdating || !hasPermission(user, 'courses:update')}
//                         onClick={() => toggleStatus(c._id, !!c.isActive)}
//                         className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all 
//                             ${c.isActive ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'} 
//                             ${isUpdating || !hasPermission(user, 'courses:update') ? 'opacity-50 cursor-not-allowed' : ''} ${isUpdating ? 'animate-pulse' : ''}`}
//                     >
//                         {c.isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
//                         {c.isActive ? 'Active' : 'Inactive'}
//                     </button>
//                 );
//             }
//         },
//         {
//             header: '',
//             id: 'actions',
//             cell: ({ row }) => (
//                 <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
//                     {hasPermission(user, 'courses:update') && (
//                         <button
//                             onClick={() => handleOpenModal('edit', row.original)}
//                             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
//                         >
//                             <Settings2 size={18} />
//                         </button>
//                     )}
//                 </div>
//             )
//         }
//     ], [updatingId, API_URL]);

//     // Table
//     const table = useReactTable({
//         data: courses,                    // ← must be array (your fetch already does this)
//         columns,
//         state: { globalFilter },
//         onGlobalFilterChange: setGlobalFilter,
//         globalFilterFn: (row, columnId, filterValue) => {
//             const value = (filterValue || '').toLowerCase().trim();
//             if (!value) return true;
//             const course = row.original || {};
//             return (
//                 getLangValue(course.title, 'en').toLowerCase().includes(value) ||
//                 getLangValue(course.description, 'en').toLowerCase().includes(value) ||
//                 getLangValue(course.category, 'en').toLowerCase().includes(value) ||
//                 getLangValue(course.instructor, 'en').toLowerCase().includes(value)
//             );
//         },
//         getCoreRowModel: getCoreRowModel(),
//         getFilteredRowModel: getFilteredRowModel(),
//         getSortedRowModel: getSortedRowModel(),
//         getPaginationRowModel: getPaginationRowModel(),
//         initialState: { pagination: { pageSize: 10 } }
//     });

//     const handleThumbnailUpload = async (e) => {
//         const file = e.target.files?.[0];
//         if (!file) return;

//         setUploadingThumbnail(true);

//         try {
//             const uploadPayload = new FormData();
//             uploadPayload.append('file', file);

//             const res = await api.post('/admin/media/upload', uploadPayload, {
//                 headers: { 'Content-Type': 'multipart/form-data' }
//             });

//             console.log('Full upload response:', res.data);

//             const uploaded = res.data.data || res.data;

//             let previewUrl = URL.createObjectURL(file);

//             if (uploaded?.fullUrl) {
//                 previewUrl = uploaded.fullUrl;
//             } else if (uploaded?.url) {
//                 const cleanUrl = uploaded.url.startsWith('/') ? uploaded.url : `/${uploaded.url}`;
//                 previewUrl = `${API_URL}${cleanUrl}`;
//             }

//             setFormData(prev => ({
//                 ...prev,
//                 thumbnail: uploaded._id || uploaded.filename || null,
//                 thumbnailPreviewUrl: previewUrl.startsWith('https://') || previewUrl.startsWith('http://')
//                     ? previewUrl
//                     : `${API_URL}${previewUrl.startsWith('/') ? '' : '/'}${previewUrl}`
//             }));
//         } catch (err) {
//             console.error('Upload error:', err);
//             alert('Upload failed: ' + (err.response?.data?.message || err.message));
//         } finally {
//             setUploadingThumbnail(false);
//         }
//     };

    

//     return (
//         <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
//             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
//                 <div className="flex items-center gap-4">
//                     <button onClick={fetchCourses} className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
//                         <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
//                     </button>
//                     {hasPermission(user, 'courses:create') && (
//                         <button onClick={() => handleOpenModal('create')} className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200">
//                             <Plus size={18} strokeWidth={3} /> Create Course
//                         </button>
//                     )}
//                 </div>
//             </div>

//             <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
//                 <div className="p-8 border-b border-gray-50 bg-gray-50/30">
//                     <div className="relative group max-w-2xl mx-auto">
//                         <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
//                         <input
//                             type="text"
//                             placeholder="Search courses..."
//                             className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-4xl outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
//                             value={globalFilter ?? ''}
//                             onChange={e => setGlobalFilter(e.target.value)}
//                         />
//                     </div>
//                 </div>

//                 <div className="overflow-x-auto min-h-[400px]">
//                     <table className="w-full border-collapse">
//                         <thead>
//                             {table.getHeaderGroups().map(headerGroup => (
//                                 <tr key={headerGroup.id} className="bg-white border-b border-gray-50">
//                                     {headerGroup.headers.map(header => (
//                                         <th key={header.id} className="px-10 py-7 text-left group/th cursor-pointer select-none" onClick={header.column.getToggleSortingHandler()}>
//                                             <div className="flex items-center gap-3">
//                                                 <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover/th:text-gray-900 transition-colors">
//                                                     {flexRender(header.column.columnDef.header, header.getContext())}
//                                                 </span>
//                                                 {header.column.getIsSorted() && (header.column.getIsSorted() === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
//                                             </div>
//                                         </th>
//                                     ))}
//                                 </tr>
//                             ))}
//                         </thead>
//                         <tbody className="divide-y divide-gray-50">
//                             {loading ? (
//                                 <tr><td colSpan="6" className="px-10 py-20 text-center text-gray-400">Loading...</td></tr>
//                             ) : table.getRowModel().rows.length > 0 ? (
//                                 table.getRowModel().rows.map(row => (
//                                     <tr key={row.id} className="group hover:bg-gray-50/50 transition-all duration-300">
//                                         {row.getVisibleCells().map(cell => (
//                                             <td key={cell.id} className="px-10 py-6 whitespace-nowrap">
//                                                 {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                                             </td>
//                                         ))}
//                                     </tr>
//                                 ))
//                             ) : (
//                                 <tr><td colSpan="6" className="px-10 py-40 text-center"><h3 className="text-xl font-black text-gray-900">No courses found</h3></td></tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>

//             {/* Modal */}
//             <AnimatePresence>
//                 {showModal && (
//                     <div className="fixed inset-0 z-100 flex items-center justify-center p-4 md:p-6 overflow-hidden">
//                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
//                         <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
//                             <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
//                                 <div className="flex items-center gap-4">
//                                     <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg"><Briefcase size={28} /></div>
//                                     <div>
//                                         <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{modalMode === 'create' ? 'Create New Course' : 'Edit Course'}</h2>
//                                     </div>
//                                 </div>
//                                 <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={24} /></button>
//                             </div>

//                             {/* Language switcher added here */}
//                          <div className="px-8 py-4 bg-gray-50 border-b flex items-center justify-between">
//                                 <div className="flex items-center gap-3">
//                                     <Globe size={18} className="text-gray-600" />
//                                     <span className="text-sm font-bold text-gray-700">Content Language</span>
//                                 </div>
//                                 <div className="flex gap-2">
//                                     {LANGUAGES.map((lang) => (
//                                         <LangTab key={lang.code} lang={lang} />
//                                     ))}
//                                 </div>
//                             </div>

//                             <div className="flex border-b border-gray-50 px-8 bg-gray-50/10 gap-4 overflow-x-auto">
//                                 {[
//                                     { id: 'basic', label: 'Basic Info', icon: PencilLine },
//                                     { id: 'details', label: 'Details & Lists', icon: FileText },
//                                     { id: 'lectures', label: 'Lectures', icon: Video },
//                                     { id: 'instructor', label: 'Instructor', icon: User }
//                                 ].map(tab => (
//                                     <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-6 py-5 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'text-gray-900' : 'text-gray-400'}`}>
//                                         <tab.icon size={16} /> {tab.label}
//                                         {activeTab === tab.id && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900" />}
//                                     </button>
//                                 ))}
//                             </div>

//                             <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-8">
//                                 {activeTab === 'basic' && (
//                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                            <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title *</label>
//                                                 <input
//                                                     type="text"
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                    value={formData.title?.[activeLang] ?? ''}
//                                                     onChange={(e) => updateTopLevelLang('title', e.target.value)}
//                                                     required
//                                                     placeholder={`Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                 />
//                                             </div>

//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subtitle</label>
//                                                 <input
//                                                     type="text"
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                     value={formData.subtitle?.[activeLang] ?? ''}
//                                                     onChange={(e) => updateTopLevelLang('subtitle', e.target.value)}
//                                                     placeholder={`Subtitle in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                 />
//                                             </div>

//                                             <div className="md:col-span-2 space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
//                                                 <textarea
//                                                     rows={4}
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all resize-y"
//                                                     value={formData.description?.[activeLang] ?? ''}
//                                                     onChange={(e) => updateTopLevelLang('description', e.target.value)}
//                                                     placeholder={`Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                 />
//                                             </div> 
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category *</label>
//                                                 <select
//     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
//     value={formData.category}
//     onChange={e => setFormData({ ...formData, category: e.target.value })}
//     required
// >
//     <option value="">Select Category</option>
//     {categories.map(cat => {
//         const displayName = 
//             typeof cat.name === 'string' 
//                 ? cat.name 
//                 : getLangValue(cat.name, 'en') || 'Unnamed Category';

//         return (
//             <option key={cat._id} value={cat._id}>
//                 {displayName}
//             </option>
//         );
//     })}
// </select>
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Level</label>
//                                                 <select className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value })}>
//                                                     <option value="beginner">Beginner</option>
//                                                     <option value="intermediate">Intermediate</option>
//                                                     <option value="advanced">Advanced</option>
//                                                 </select>
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Language</label>
//                                                 <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.language} onChange={e => setFormData({ ...formData, language: e.target.value })} />
//                                             </div>
//                                             <div className="space-y-2 md:col-span-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Duration</label>
//                                                 <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" placeholder="e.g. 4 Weeks, 10 Days" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price *</label>
//                                                 <input
//                                                     type="number"
//                                                     min="0"
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
//                                                     value={formData.price}
//                                                     onChange={e => {
//                                                         const nextPrice = e.target.value;
//                                                         setFormData(prev => {
//                                                             const next = { ...prev, price: nextPrice };
//                                                             const priceValue = Number(nextPrice) || 0;
//                                                             if (priceValue <= 0) {
//                                                                 next.discountedPrice = '';
//                                                                 next.discountPercent = '';
//                                                                 return next;
//                                                             }
//                                                             const percentValue = toNumberOrNull(prev.discountPercent);
//                                                             if (percentValue != null && percentValue > 0) {
//                                                                 const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
//                                                                 next.discountedPrice = computed != null ? String(computed) : '';
//                                                             } else {
//                                                                 const discountedValue = toNumberOrNull(prev.discountedPrice);
//                                                                 if (discountedValue != null) {
//                                                                     const percent = calcDiscountPercentFromPrices(priceValue, discountedValue);
//                                                                     next.discountPercent = percent != null ? String(percent) : '';
//                                                                 }
//                                                                 if (discountedValue != null && discountedValue >= priceValue) {
//                                                                     next.discountedPrice = '';
//                                                                     next.discountPercent = '';
//                                                                 }
//                                                             }
//                                                             return next;
//                                                         });
//                                                     }}
//                                                     required
//                                                 />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discount (%)</label>
//                                                 <input
//                                                     type="number"
//                                                     min="0"
//                                                     max="100"
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
//                                                     value={formData.discountPercent}
//                                                     onChange={e => {
//                                                         const nextPercent = e.target.value;
//                                                         setFormData(prev => {
//                                                             const next = { ...prev, discountPercent: nextPercent };
//                                                             const priceValue = Number(prev.price) || 0;
//                                                             if (priceValue <= 0) {
//                                                                 next.discountedPrice = '';
//                                                                 next.discountPercent = '';
//                                                                 return next;
//                                                             }
//                                                             const percentValue = toNumberOrNull(nextPercent);
//                                                             if (percentValue != null && percentValue > 0) {
//                                                                 const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
//                                                                 next.discountedPrice = computed != null ? String(computed) : '';
//                                                             } else {
//                                                                 next.discountedPrice = '';
//                                                             }
//                                                             return next;
//                                                         });
//                                                     }}
//                                                     placeholder="e.g. 10"
//                                                 />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discounted Price</label>
//                                                 <input
//                                                     type="number"
//                                                     min="0"
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
//                                                     value={formData.discountedPrice}
//                                                     onChange={e => {
//                                                         const nextDiscounted = e.target.value;
//                                                         setFormData(prev => {
//                                                             const next = { ...prev, discountedPrice: nextDiscounted };
//                                                             const priceValue = Number(prev.price) || 0;
//                                                             if (priceValue <= 0) {
//                                                                 next.discountedPrice = '';
//                                                                 next.discountPercent = '';
//                                                                 return next;
//                                                             }
//                                                             const discountedValue = toNumberOrNull(nextDiscounted);
//                                                             const percent = discountedValue != null
//                                                                 ? calcDiscountPercentFromPrices(priceValue, discountedValue)
//                                                                 : null;
//                                                             next.discountPercent = percent != null ? String(percent) : '';
//                                                             if (discountedValue != null && discountedValue >= priceValue) {
//                                                                 next.discountPercent = '';
//                                                             }
//                                                             return next;
//                                                         });
//                                                     }}
//                                                 />
//                                             </div>
//                                         </div>

//                                         {/* Thumbnail */}
//                                         <div className="space-y-4">
//                                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail</label>

//                                             {formData.thumbnailPreviewUrl && (
//                                                 <div className="mb-4">
//                                                     <p className="text-xs text-gray-500 font-bold mb-2">Selected Thumbnail:</p>
//                                                     <img
//                                                         src={formData.thumbnailPreviewUrl}
//                                                         alt="Thumbnail preview"
//                                                         className="h-48 w-auto rounded-2xl object-cover border border-gray-100 shadow-md"
//                                                         onError={(e) => {
//                                                             console.error('Image failed to load from:', formData.thumbnailPreviewUrl);
//                                                             e.target.onerror = null;
//                                                             e.target.src = "";
//                                                         }}
//                                                     />
//                                                 </div>
//                                             )}

//                                             <div className="flex flex-col gap-3">
//                                                 <input
//                                                     type="file"
//                                                     accept="image/*"
//                                                     onChange={handleThumbnailUpload}
//                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold text-sm file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-gray-900 file:text-white hover:file:bg-gray-800 cursor-pointer"
//                                                     disabled={uploadingThumbnail}
//                                                 />

//                                                 {uploadingThumbnail && (
//                                                     <p className="text-xs text-indigo-600 font-bold">Uploading thumbnail...</p>
//                                                 )}
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}
//                                     {activeTab === "details" && (
//                                     <div className="space-y-8">
//                                         {["whatYouWillLearn", "benefits", "whoIsThisFor"].map((field) => (
//                                             <div key={field} className="space-y-4">
//                                                 <div className="flex items-center justify-between">
//                                                     <label className="text-sm font-black text-gray-700 uppercase tracking-wide">
//                                                         {field.replace(/([A-Z])/g, " $1")}
//                                                     </label>
//                                                     <button
//                                                         type="button"
//                                                         onClick={() =>
//                                                             setFormData((prev) => ({
//                                                                 ...prev,
//                                                                 [field]: [...prev[field], { en: "", hi: "", gu: "" }],
//                                                             }))
//                                                         }
//                                                         className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
//                                                     >
//                                                         + Add Item
//                                                     </button>
//                                                 </div>

//                                                 {formData[field].map((item, idx) => (
//                                                     <div key={`${field}-${idx}`} className="flex gap-3 items-center">
//                                                         <input
//                                                             type="text"
//                                                             className="flex-1 px-5 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
//                                                           value={item?.[activeLang] ?? ''}
//                                                             onChange={(e) => updateArrayLangItem(field, idx, e.target.value)}
//                                                             placeholder={`Enter in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
//                                                         />
//                                                         <button
//                                                             type="button"
//                                                             onClick={() =>
//                                                                 setFormData((prev) => ({
//                                                                     ...prev,
//                                                                     [field]: prev[field].filter((_, i) => i !== idx),
//                                                                 }))
//                                                             }
//                                                             className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
//                                                         >
//                                                             <Trash2 size={18} />
//                                                         </button>
//                                                     </div>
//                                                 ))}
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}

//                               {activeTab === 'lectures' && (
//                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
//                                         <div className="flex justify-between items-center">
//                                             <h3 className="font-bold">Course Sections</h3>
//                                             <button
//                                                 type="button"
//                                                 onClick={() => setFormData({
//                                                     ...formData,
//                                                     sections: [...formData.sections, {
//                                                         title: { en: '', hi: '', gu: '' },
//                                                         order: formData.sections.length + 1,
//                                                         lectures: []
//                                                     }]
//                                                 })}
//                                                 className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
//                                             >
//                                                 + Add Section
//                                             </button>
//                                         </div>

//                                         {formData.sections.map((section, sectionIndex) => (
//                                             <div key={`section-${sectionIndex}`} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
//                                                 <div className="flex justify-between items-center gap-4 mb-4">
//                                                     <input
//                                                       type="text"
//                                                       placeholder={`Section Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                       value={section.title?.[activeLang] || ''}
//                                                       onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
//                                                       className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-400 outline-none"
//                                                     />
//                                                     {hasPermission(user, 'courses:delete') && (
//                                                         <button
//                                                           type="button"
//                                                           onClick={() => {
//                                                             const sections = formData.sections.filter((_, i) => i !== sectionIndex);
//                                                             setFormData({ ...formData, sections });
//                                                           }}
//                                                           className="px-3 py-1 text-red-600 bg-red-50 rounded-lg text-xs"
//                                                         >Delete Section</button>
//                                                     )}
//                                                 </div>

//                                                 <div className="mb-3 text-xs text-gray-500 font-bold">Lectures in this Section</div>

//                                                 {section.lectures?.map((lec, lecIdx) => (
//                                                     <div key={`sec-${sectionIndex}-lec-${lecIdx}`} className="mb-3 p-3 rounded-xl border border-gray-200 bg-gray-50">
//                                                         <div className="flex items-center justify-between gap-2 mb-2">
//                                                             <span className="text-xs font-black">Lecture {lecIdx + 1}</span>
//                                                             {hasPermission(user, 'courses:delete') && (
//                                                                 <button
//                                                                     type="button"
//                                                                     onClick={() => {
//                                                                         const sections = [...formData.sections];
//                                                                         sections[sectionIndex].lectures = sections[sectionIndex].lectures.filter((_, i) => i !== lecIdx);
//                                                                         setFormData({ ...formData, sections });
//                                                                     }}
//                                                                     className="text-red-600 text-xs"
//                                                                 >Remove</button>
//                                                             )}
//                                                         </div>
//                                                         <input
//                                                             type="text"
//                                                             placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                             className="w-full mb-2 px-3 py-2 text-sm border border-gray-200 rounded-lg"
//                                                             value={(lec.title && lec.title[activeLang]) || ''}
//                                                             onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'title', e.target.value)}
//                                                         />
//                                                         <textarea
//                                                             rows={2}
//                                                             placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
//                                                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
//                                                             value={(lec.description && lec.description[activeLang]) || ''}
//                                                             onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'description', e.target.value)}
//                                                         />
//                                                     </div>
//                                                 ))}

//                                                 <button
//                                                     type="button"
//                                                     onClick={() => {
//                                                         const sections = [...formData.sections];
//                                                         const sectionItem = sections[sectionIndex] || { lectures: [] };
//                                                         sectionItem.lectures = [...(sectionItem.lectures || []), {
//                                                             title: { en: '', hi: '', gu: '' },
//                                                             description: { en: '', hi: '', gu: '' },
//                                                             duration: '',
//                                                             video: null,
//                                                             pdf: null,
//                                                             exam: null,
//                                                             whatsappGroupLink: '',
//                                                             isActive: true,
//                                                             order: (sectionItem.lectures?.length || 0) + 1
//                                                         }];
//                                                         sections[sectionIndex] = sectionItem;
//                                                         setFormData({ ...formData, sections });
//                                                     }}
//                                                     className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold"
//                                                 >+ Add Lecture in Section</button>
//                                             </div>
//                                         ))}

//                                         <div className="flex justify-between items-center">
//                                             <h3 className="font-bold">Flat Lecture List (backward compatible)</h3>
//                                             <button type="button" onClick={() => setFormData({ ...formData, lectures: [...formData.lectures, { title: { en: '', hi: '', gu: '' }, description: { en: '', hi: '', gu: '' }, duration: '', video: null, pdf: null, exam: null, whatsappGroupLink: '', isActive: true }] })} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">+ Add Lecture/Exam Slot</button>
//                                         </div>

//                                         {formData.lectures.map((lec, index) => (
//                                             <div key={index} className="p-5 bg-gray-50 rounded-2xl border border-gray-200 space-y-5 shadow-sm">
//                                                 <div className="flex justify-between items-center">
//                                                     <span className="font-black text-gray-500 text-sm">Item {index + 1}</span>
//                                                     {hasPermission(user, 'courses:delete') && (
//                                                         <button
//                                                             type="button"
//                                                             onClick={() => {
//                                                                 const updated = formData.lectures.filter((_, i) => i !== index);
//                                                                 setFormData({ ...formData, lectures: updated });
//                                                             }}
//                                                             className="text-red-500 hover:text-red-700"
//                                                         >
//                                                             <Trash2 size={18} />
//                                                         </button>
//                                                     )}
//                                                 </div>

//                                                 <input
//                                                     type="text"
//                                                     placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label} *`}
//                                                     className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
//                                                     value={getLangValue(lec.title,activeLang)}
//                                                     onChange={(e) => updateLectureLangField(index, 'title', e.target.value)}
//                                                     required
//                                                 />

//                                                 <textarea
//                                                     placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label} (optional)`}
//                                                     className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium resize-y min-h-[80px]"
//                                                     value={getLangValue(lec.description,activeLang)}
//                                                     onChange={(e) => updateLectureLangField(index, 'description', e.target.value)}
//                                                 />

//                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                                                     <div>
//                                                         <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Duration</label>
//                                                         <input
//                                                             type="text"
//                                                             placeholder="e.g. 45 min"
//                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
//                                                             value={lec.duration}
//                                                             onChange={e => {
//                                                                 const list = [...formData.lectures];
//                                                                 list[index].duration = e.target.value;
//                                                                 setFormData({ ...formData, lectures: list });
//                                                             }}
//                                                         />
//                                                     </div>

//                                                     <div>
//                                                         <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">WhatsApp Group Link</label>
//                                                         <input
//                                                             type="url"
//                                                             placeholder="optional link"
//                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
//                                                             value={lec.whatsappGroupLink || ''}
//                                                             onChange={e => {
//                                                                 const list = [...formData.lectures];
//                                                                 list[index].whatsappGroupLink = e.target.value;
//                                                                 setFormData({ ...formData, lectures: list });
//                                                             }}
//                                                         />
//                                                     </div>
//                                                 </div>

//                                                 <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//                                                     {/* Video */}
//                                                     <div className="space-y-2">
//                                                         <label className="text-xs font-bold text-gray-500">Video</label>
//                                                         <button
//                                                             type="button"
//                                                             onClick={() => openLibrary('video', index)}
//                                                             className="w-full p-3 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 transition"
//                                                         >
//                                                             Select Video
//                                                         </button>
//                                                         {lec.videoDisplayName && (
//                                                             <div className="mt-2 text-xs text-green-700 bg-green-50 p-2 rounded-lg">
//                                                                 ✓ {lec.videoDisplayName}
//                                                             </div>
//                                                         )}
//                                                     </div>

//                                                     {/* PDF */}
//                                                     <div className="space-y-2">
//                                                         <label className="text-xs font-bold text-gray-500">PDF Notes</label>
//                                                         <button
//                                                             type="button"
//                                                             onClick={() => openLibrary('pdf', index)}
//                                                             className="w-full p-3 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition"
//                                                         >
//                                                             Select PDF
//                                                         </button>
//                                                         {lec.pdfDisplayName && (
//                                                             <div className="mt-2 text-xs text-blue-700 bg-blue-50 p-2 rounded-lg">
//                                                                 ✓ {lec.pdfDisplayName}
//                                                             </div>
//                                                         )}
//                                                     </div>

//                                                     {/* Exam Dropdown */}
//                                                     <div className="space-y-2">
//                                                         <label className="text-xs font-bold text-gray-500">Exam / Quiz</label>
//                                                         <select
//                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none appearance-none"
//                                                             value={lec.exam || ''}
//                                                             onChange={(e) => {
//                                                                 const list = [...formData.lectures];
//                                                                 list[index].exam = e.target.value || null;
//                                                                 const selectedExam = examsList.find(ex => ex._id === e.target.value);
//                                                                 if (selectedExam) {
//                                                                     list[index].examPreviewTitle = getLangValue(selectedExam.title) || 'Untitled';
//                                                                 } else {
//                                                                     list[index].examPreviewTitle = null;
//                                                                 }
//                                                                 setFormData({ ...formData, lectures: list });
//                                                             }}
//                                                         >
//                                                             <option value="">No Exam Assigned</option>
//                                                             {examsList.map((exam) => (
//                                                                 <option key={exam._id} value={exam._id}>
//                                                                     {getLangValue(exam.title) || 'Untitled Exam'}
//                                                                     {exam.startDate && exam.endDate
//                                                                         ? ` (${Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / 60000)} min)`
//                                                                         : ''}
//                                                                     {exam.totalMarks ? ` • ${exam.totalMarks} marks` : ''}
//                                                                 </option>
//                                                             ))}
//                                                         </select>

//                                                         {lec.examPreviewTitle && (
//                                                             <div className="mt-2 text-xs text-purple-700 bg-purple-50 p-2 rounded-lg">
//                                                                 ✓ {lec.examPreviewTitle}
//                                                             </div>
//                                                         )}
//                                                     </div>
//                                                 </div>

//                                                 <div className="flex items-center gap-3 pt-2">
//                                                     <input
//                                                         type="checkbox"
//                                                         checked={lec.isActive !== false}
//                                                         onChange={e => {
//                                                             const list = [...formData.lectures];
//                                                             list[index].isActive = e.target.checked;
//                                                             setFormData({ ...formData, lectures: list });
//                                                         }}
//                                                         className="w-4 h-4 text-indigo-600 rounded"
//                                                     />
//                                                     <span className="text-sm text-gray-600">Active</span>
//                                                 </div>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}

//                                 {activeTab === 'instructor' && (
//                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
//                                         <div className="space-y-2">
//     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//         Select Instructor
//     </label>
//     <select
//         className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
//         value={formData.instructor}
//         onChange={e => setFormData({ ...formData, instructor: e.target.value })}
//         required
//     >
//         <option value="">Choose an Instructor</option>
//         {teamMembers.map(member => {
//             // Safety: handle both string and object cases
//             const displayName =
//                 typeof member.name === 'string'
//                     ? member.name
//                     : getLangValue(member.name, 'en') || 'Unnamed Instructor';

//             const designationDisplay =
//                 typeof member.designation === 'string'
//                     ? member.designation
//                     : getLangValue(member.designation, 'en') || '—';

//             return (
//                 <option key={member._id} value={member._id}>
//                     {displayName} ({designationDisplay})
//                 </option>
//             );
//         })}
//     </select>
// </div>
//                                     </div>
//                                 )}

//                                <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
//                   <div className="flex items-center gap-2">
//                     <button
//                       type="button"
//                       onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
//                       className={`w-10 h-6 p-1 rounded-full relative transition-colors ${
//                         formData.isActive ? 'bg-green-500' : 'bg-gray-200'
//                       }`}
//                     >
//                       <div
//                         className={`w-4 h-4 bg-white rounded-full transition-all ${
//                           formData.isActive ? 'translate-x-4' : ''
//                         }`}
//                       />
//                     </button>
//                     <span className="text-xs font-bold">{formData.isActive ? 'Active' : 'Draft'}</span>
//                   </div>
//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all disabled:opacity-50"
//                   >
//                     {loading ? 'Saving...' : modalMode === 'create' ? 'Create Course' : 'Save Changes'}
//                   </button>
//                 </div>
//                             </form>
//                         </motion.div>
//                     </div>
//                 )}
//             </AnimatePresence>

//             {/* Media Library Modal */}
//             <AnimatePresence>
//                 {showLibrary && (
//                     <div className="fixed inset-0 z-110 flex items-center justify-center p-4 md:p-6 overflow-hidden">
//                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLibrary(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
//                         <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[85vh]">
//                             <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
//                                 <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Select {libraryType.toUpperCase()}</h2>
//                                 <button onClick={() => setShowLibrary(false)} className="p-2 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={20} /></button>
//                             </div>
//                             <div className="flex-1 overflow-hidden p-6">
//                                 <MediaLibrary type={libraryType} onSelect={handleLibrarySelect} />
//                             </div>
//                         </motion.div>
//                     </div>
//                 )}
//             </AnimatePresence>

//             <style dangerouslySetInnerHTML={{
//                 __html: `
//                 .custom-scrollbar::-webkit-scrollbar { width: 6px; }
//                 .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
//                 .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
//             `}} />
//         </div>
//     );
// };

// export default AdminCourses;









// // import React, { useState, useEffect, useMemo } from 'react';
// // import api from '../../services/api';
// // import {
// //     Search,
// //     RefreshCcw,
// //     Plus,
// //     Briefcase,
// //     CheckCircle2,
// //     XCircle,
// //     ChevronUp,
// //     ChevronDown,
// //     Settings2,
// //     PencilLine,
// //     Trash2,
// //     FileText,
// //     Video,
// //     User,
// //     Image as ImageIcon,
// //     Globe,
// // } from 'lucide-react';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import {
// //     useReactTable,
// //     getCoreRowModel,
// //     flexRender,
// //     getFilteredRowModel,
// //     getSortedRowModel,
// //     getPaginationRowModel,
// // } from '@tanstack/react-table';
// // import MediaLibrary from '../../components/admin/MediaLibrary';
// // import { useAuth } from '../../context/AuthContext';
// // import { hasPermission } from '../../utils/permissions';

// // const API_URL = import.meta.env.VITE_API_URL;

// // const LANGUAGES = [
// //   { code: "en", label: "English", short: "EN" },
// //   { code: "hi", label: "हिन्दी", short: "HI" },
// //   { code: "gu", label: "ગુજરાતી", short: "GU" },
// // ];

// // const AdminCourses = () => {
// //   const { user } = useAuth();
// //   const [courses, setCourses] = useState([]);
// //     const [categories, setCategories] = useState([]);
// //     const [teamMembers, setTeamMembers] = useState([]);
// //     const [examsList, setExamsList] = useState([]);
// //     const [loading, setLoading] = useState(true);
// //     const [globalFilter, setGlobalFilter] = useState('');
// //     const [selectedCourse, setSelectedCourse] = useState(null);
// //     const [showModal, setShowModal] = useState(false);
// //     const [modalMode, setModalMode] = useState('create');
// //     const [activeTab, setActiveTab] = useState('basic');
// //     const [updatingId, setUpdatingId] = useState(null);

// //     const [tableLang, setTableLang] = useState('en');
// //     const [activeLang, setActiveLang] = useState('en');

// //     const [showLibrary, setShowLibrary] = useState(false);
// //     const [libraryType, setLibraryType] = useState('video');
// //     const [targetLectureIndex, setTargetLectureIndex] = useState(null);
// //     const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

// //   const initialFormState = {
// //         title: { en: '', hi: '', gu: '' },
// //         subtitle: { en: '', hi: '', gu: '' },
// //         description: { en: '', hi: '', gu: '' },
// //         category: '',
// //         instructor: '',
// //         level: 'beginner',
// //         language: 'English',
// //         price: '',
// //         discountedPrice: '',
// //         discountPercent: '',
// //         duration: '',
// //         whatYouWillLearn: [{ en: '', hi: '', gu: '' }],
// //         benefits: [{ en: '', hi: '', gu: '' }],
// //         whoIsThisFor: [{ en: '', hi: '', gu: '' }],
// //         thumbnail: null,
// //         thumbnailPreviewUrl: null,
// //         sections: [],
// //         lectures: [],
// //         isActive: true
// //     };

// //   const [formData, setFormData] = useState(initialFormState);

// //   console.log('Form Data:', formData);
// //     const getThumbnailPreviewUrl = (thumbnailData) => {
// //         if (!thumbnailData) return null;

// //         let path = '';

// //         if (typeof thumbnailData === 'string') {
// //             path = thumbnailData;
// //         } else if (typeof thumbnailData === 'object' && thumbnailData !== null) {
// //             path = thumbnailData.url || thumbnailData.filename || thumbnailData._id || '';
// //         }

// //         if (!path) return null;

// //         let fullUrl;

// //         if (path.startsWith('https://') || path.startsWith('http://')) {
// //             fullUrl = path;
// //         }
// //         else if (path.includes('/uploads/thumbnails/') || path.includes('/thumbnails/')) {
// //             fullUrl = `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
// //         }
// //         else if (path.startsWith('/')) {
// //             fullUrl = `${API_URL}${path}`;
// //         }
// //         else {
// //             fullUrl = `${API_URL}/uploads/thumbnails/${path}`;
// //         }

// //         return fullUrl;
// //     };

// // const getLangValue = (obj, lang = 'en') => {
// //     if (!obj) return '';
// //     if (typeof obj === 'string') return obj;
// //     if (typeof obj === 'object') {
// //         return obj[lang] || obj.en || obj[Object.keys(obj)[0]] || '';
// //     }
// //     return String(obj);
// // };

// // const toNumberOrNull = (value) => {
// //     if (value === '' || value === null || value === undefined) return null;
// //     const n = Number(value);
// //     return Number.isFinite(n) ? n : null;
// // };

// // const roundInr = (value) => Math.round(value);

// // const calcDiscountedPriceFromPercent = (price, percent) => {
// //     const p = Number(price) || 0;
// //     const d = Number(percent) || 0;
// //     if (p <= 0 || d <= 0) return null;
// //     const clamped = Math.min(100, Math.max(0, d));
// //     const discounted = p - (p * clamped) / 100;
// //     const rounded = roundInr(discounted);
// //     return Math.max(0, rounded);
// // };

// // const calcDiscountPercentFromPrices = (price, discountedPrice) => {
// //     const p = Number(price) || 0;
// //     const dp = Number(discountedPrice) || 0;
// //     if (p <= 0 || dp <= 0 || dp >= p) return null;
// //     return Math.round(((p - dp) / p) * 100);
// // };

// // const updateTopLevelLang = (field, value) => {
// //     setFormData(prev => {
// //         // Make sure we never lose other languages
// //         const current = prev[field] || { en: '', hi: '', gu: '' };
// //         return {
// //             ...prev,
// //             [field]: {
// //                 ...current,
// //                 [activeLang]: value
// //             }
// //         };
// //     });
// // };

// // const updateArrayLangItem = (field, index, value) => {
// //         setFormData((prev) => {
// //             const arr = [...prev[field]];
// //             arr[index] = { ...arr[index], [activeLang]: value };
// //             return { ...prev, [field]: arr };
// //         });
// //     };

// //   const updateLectureLangField = (index, subField, value) => {
// //         setFormData((prev) => {
// //             const lectures = [...prev.lectures];
// //             lectures[index] = {
// //                 ...lectures[index],
// //                 [subField]: { ...lectures[index][subField], [activeLang]: value },
// //             };
// //             return { ...prev, lectures };
// //         });
// //     };

// // const updateSectionTitle = (sectionIndex, value) => {
// //         setFormData((prev) => {
// //             const sections = [...prev.sections];
// //             const section = sections[sectionIndex] || { title: { en:'', hi:'', gu:'' }, lectures: [] };
// //             section.title = { ...section.title, [activeLang]: value };
// //             sections[sectionIndex] = section;
// //             return { ...prev, sections };
// //         });
// //     };

// // const updateSectionLectureLangField = (sectionIndex, lectureIndex, subField, value) => {
// //         setFormData((prev) => {
// //             const sections = [...prev.sections];
// //             const section = sections[sectionIndex] || { lectures: [] };
// //             const lectures = section.lectures ? [...section.lectures] : [];
// //             const lecture = lectures[lectureIndex] || { title:{en:'',hi:'',gu:''}, description:{en:'',hi:'',gu:''} };
// //             lecture[subField] = { ...lecture[subField], [activeLang]: value };
// //             lectures[lectureIndex] = lecture;
// //             sections[sectionIndex] = { ...section, lectures };
// //             return { ...prev, sections };
// //         });
// //     };

// //  useEffect(() => {
// //         fetchCourses();
// //         fetchCategories();
// //         fetchTeamMembers();
// //         fetchExams();
// //     }, []);

// //  const fetchCourses = async () => {
// //         setLoading(true);
// //         try {
// //             const response = await api.get('/admin/courses/all');
// //             setCourses(response.data.data || []);
// //             console.log('API Response:', response?.data);
// // console.log('Setting courses to:', response?.data?.data || []);
// //         } catch (error) {
// //             console.error('Failed to fetch courses:', error);
// //         } finally {
// //             setLoading(false);
// //         }
// //     };

// //     const fetchCategories = async () => {
// //         try {
// //             const response = await api.get('/admin/categories');
// //             setCategories(response.data.data || []);
// //         } catch (error) {
// //             console.error('Failed to fetch categories:', error);
// //         }
// //     };

// //     const fetchTeamMembers = async () => {
// //         try {
// //             const response = await api.get('/admin/team');
// //             setTeamMembers(Array.isArray(response.data) ? response.data : response.data.data || []);
// //         } catch (error) {
// //             console.error('Failed to fetch team members:', error);
// //             setTeamMembers([]);
// //         }
// //     };

// //     const fetchExams = async () => {
// //         try {
// //             const response = await api.get('/admin/exams');
// //             setExamsList(response.data.data || []);
// //         } catch (error) {
// //             console.error('Failed to fetch exams for dropdown:', error);
// //             setExamsList([]);
// //         }
// //     };

// //   const handleLibrarySelect = (file) => {
// //         if (!file?._id) {
// //             alert("Selected media has no _id");
// //             return;
// //         }

// //         const displayName = file.filename || (file.url ? file.url.split("/").pop() : "Untitled");

// //         setFormData((prev) => {
// //             if (targetLectureIndex === -1) {
// //                 return {
// //                     ...prev,
// //                     thumbnail: file._id,
// //                     thumbnailPreviewUrl: file.url || getThumbnailPreviewUrl(file),
// //                 };
// //             }

// //             if (targetLectureIndex !== null) {
// //                 const lectures = [...prev.lectures];
// //                 if (libraryType === "video") {
// //                     lectures[targetLectureIndex] = {
// //                         ...lectures[targetLectureIndex],
// //                         video: file._id,
// //                         videoPreviewUrl: file.url,
// //                         videoDisplayName: displayName,
// //                     };
// //                 } else if (libraryType === "pdf") {
// //                     lectures[targetLectureIndex] = {
// //                         ...lectures[targetLectureIndex],
// //                         pdf: file._id,
// //                         pdfPreviewUrl: file.url,
// //                         pdfDisplayName: displayName,
// //                     };
// //                 }
// //                 return { ...prev, lectures };
// //             }

// //             return prev;
// //         });

// //         setShowLibrary(false);
// //         setTargetLectureIndex(null);
// //     };

// //    const openLibrary = (type, index = null) => {
// //         setLibraryType(type);
// //         setTargetLectureIndex(index);
// //         setShowLibrary(true);
// //     };

// //    const handleOpenModal = (mode, course = null) => {
// //         setModalMode(mode);
// //         setActiveLang('en');

// //         if (mode === 'edit' && course) {
// //            const safeMulti = (val) => {
// //     if (typeof val === 'object' && val !== null && ('en' in val || 'hi' in val || 'gu' in val)) {
// //         return val;
// //     }
// //     return { en: val || '', hi: '', gu: '' };
// // };

// //             const priceValue = Number(course.price || 0);
// //             const discountedValue = Number(course.discountedPrice || 0);
// //             const discountPercentValue = calcDiscountPercentFromPrices(priceValue, discountedValue);

// //             setFormData({
// //                 title: safeMulti(course.title),
// //                 subtitle: safeMulti(course.subtitle),
// //                 description: safeMulti(course.description),
// //                 category: course.category?._id || course.category || '',
// //                 instructor: course.instructor?._id || course.instructor || '',
// //                 level: course.level || 'beginner',
// //                 language: course.language || 'English',
// //                 price: course.price || '',
// //                 discountedPrice: course.discountedPrice || '',
// //                 discountPercent: discountPercentValue != null ? String(discountPercentValue) : '',
// //                 duration: course.duration || '',
// //                 whatYouWillLearn: Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0
// //                     ? course.whatYouWillLearn.map(safeMulti)
// //                     : [{ en: '', hi: '', gu: '' }],
// //                 benefits: Array.isArray(course.benefits) && course.benefits.length > 0
// //                     ? course.benefits.map(safeMulti)
// //                     : [{ en: '', hi: '', gu: '' }],
// //                 whoIsThisFor: Array.isArray(course.whoIsThisFor) && course.whoIsThisFor.length > 0
// //                     ? course.whoIsThisFor.map(safeMulti)
// //                     : [{ en: '', hi: '', gu: '' }],
// //                 thumbnail: typeof course.thumbnail === 'object'
// //                     ? course.thumbnail._id
// //                     : course.thumbnail || null,
// //                 thumbnailPreviewUrl: getThumbnailPreviewUrl(
// //                     typeof course.thumbnail === 'object'
// //                         ? course.thumbnail.url || course.thumbnail.filename
// //                         : course.thumbnail
// //                 ),
// //                 sections: course.sections?.map((sec, secIdx) => ({
// //                     title: safeMulti(sec.title),
// //                     order: sec.order || secIdx + 1,
// //                     lectures: Array.isArray(sec.lectures) ? sec.lectures.map((l, idx) => ({
// //                         title: safeMulti(l.title),
// //                         description: safeMulti(l.description),
// //                         duration: l.duration || '',
// //                         video: l.video?._id || l.video || null,
// //                         pdf: l.pdf?._id || l.pdf || null,
// //                         exam: l.exam?._id || l.exam || null,
// //                         videoPreviewUrl: l.video?.url,
// //                         pdfPreviewUrl: l.pdf?.url,
// //                         examPreviewTitle: l.exam?.title?.en || null,
// //                         videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
// //                         pdfDisplayName: l.pdf?.filename || (l.pdf?.url?.split('/').pop() || null),
// //                         whatsappGroupLink: l.whatsappGroupLink || '',
// //                         isActive: l.isActive !== false,
// //                         order: l.order || idx + 1
// //                     })) : []
// //                 })) || [],
// //                 lectures: course.lectures?.map(l => ({
// //                     title: safeMulti(l.title),
// //                     description: safeMulti(l.description),
// //                     duration: l.duration || '',
// //                     video: l.video?._id || l.video || null,
// //                     pdf: l.pdf?._id || l.pdf || null,
// //                     exam: l.exam?._id || l.exam || null,
// //                     videoPreviewUrl: l.video?.url,
// //                     pdfPreviewUrl: l.pdf?.url,
// //                     examPreviewTitle: l.exam?.title?.en || null,
// //                     videoDisplayName: l.video?.filename || (l.video?.url?.split('/').pop() || null),
// //                     pdfDisplayName: l.pdf?.filename || (l.pdf?.url?.split('/').pop() || null),
// //                     whatsappGroupLink: l.whatsappGroupLink || '',
// //                     isActive: l.isActive !== false
// //                 })) || [],
// //                 isActive: course.isActive !== false
// //             });
// //             setSelectedCourse(course);
// //         } else {
// //             setFormData(initialFormState);
// //         }
// //         setActiveTab('basic');
// //         setShowModal(true);
// //     };
// //     // ─── Language Tab Component ─────────────────────────────────

// //  const LangTab = ({ lang }) => (
// //         <button
// //             type="button"
// //             onClick={() => setActiveLang(lang.code)}
// //             className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
// //                 activeLang === lang.code
// //                     ? "bg-indigo-600 text-white"
// //                     : "bg-gray-200 text-gray-700 hover:bg-gray-300"
// //             }`}
// //         >
// //             {lang.short}
// //         </button>
// //     );

// //     const handleSubmit = async (e) => {
// //         e.preventDefault();
// //         setLoading(true);

// //         try {
// //             const priceValue = Number(formData.price) || 0;
// //             const discountedValueFromInput = toNumberOrNull(formData.discountedPrice);
// //             const discountPercentValue = toNumberOrNull(formData.discountPercent);

// //             let finalDiscountedPrice = discountedValueFromInput;
// //             if ((finalDiscountedPrice === null || finalDiscountedPrice === undefined) && discountPercentValue != null) {
// //                 finalDiscountedPrice = calcDiscountedPriceFromPercent(priceValue, discountPercentValue);
// //             }

// //             // Normalize invalid discounts → remove discount
// //             if (
// //                 finalDiscountedPrice == null ||
// //                 !Number.isFinite(finalDiscountedPrice) ||
// //                 finalDiscountedPrice <= 0 ||
// //                 finalDiscountedPrice >= priceValue
// //             ) {
// //                 finalDiscountedPrice = undefined;
// //             }

// //             const payload = {
// //                 title: formData.title,
// //                 subtitle: formData.subtitle,
// //                 description: formData.description,
// //                 category: formData.category,
// //                 instructor: formData.instructor,
// //                 level: formData.level,
// //                 language: formData.language,
// //                 price: priceValue,
// //                 discountedPrice: finalDiscountedPrice,
// //                 duration: formData.duration?.trim() || undefined,
// //                 whatYouWillLearn: formData.whatYouWillLearn
// //                     .map(item => ({
// //                         en: (item.en || '').trim(),
// //                         hi: (item.hi || '').trim(),
// //                         gu: (item.gu || '').trim()
// //                     }))
// //                     .filter(item => item.en || item.hi || item.gu),
// //                 benefits: formData.benefits
// //                     .map(item => ({
// //                         en: (item.en || '').trim(),
// //                         hi: (item.hi || '').trim(),
// //                         gu: (item.gu || '').trim()
// //                     }))
// //                     .filter(item => item.en || item.hi || item.gu),
// //                 whoIsThisFor: formData.whoIsThisFor
// //                     .map(item => ({
// //                         en: (item.en || '').trim(),
// //                         hi: (item.hi || '').trim(),
// //                         gu: (item.gu || '').trim()
// //                     }))
// //                     .filter(item => item.en || item.hi || item.gu),
// //                 sections: formData.sections.map(section => ({
// //                     title: section.title,
// //                     order: section.order,
// //                     lectures: section.lectures?.map(lec => ({
// //                         title: lec.title,
// //                         description: lec.description,
// //                         duration: lec.duration?.trim() || undefined,
// //                         video: lec.video || undefined,
// //                         pdf: lec.pdf || undefined,
// //                         exam: lec.exam || undefined,
// //                         whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
// //                         isActive: lec.isActive !== false,
// //                         order: lec.order
// //                     })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu)
// //                 })).filter(section => section.title?.en || section.title?.hi || section.title?.gu),
// //                 lectures: formData.lectures.map(lec => ({
// //                     title: lec.title,
// //                     description: lec.description,
// //                     duration: lec.duration?.trim() || undefined,
// //                     video: lec.video || undefined,
// //                     pdf: lec.pdf || undefined,
// //                     exam: lec.exam || undefined,
// //                     whatsappGroupLink: lec.whatsappGroupLink?.trim() || undefined,
// //                     isActive: lec.isActive !== false
// //                 })).filter(lec => lec.title?.en || lec.title?.hi || lec.title?.gu),
// //                 isActive: formData.isActive
// //             };
// //             if (formData.thumbnail) {
// //                 payload.thumbnail = formData.thumbnail;
// //             }

// //             if (modalMode === 'create') {
// //                 await api.post('/admin/courses', payload);
// //             } else {
// //                 await api.patch(`/admin/courses/${selectedCourse._id}`, payload);
// //             }

// //             await fetchCourses();
// //             setShowModal(false);
// //         } catch (error) {
// //             console.error('Failed to save course:', error);
// //             alert('Failed to save course.\n' + (error.response?.data?.message || error.message));
// //         } finally {
// //             setLoading(false);
// //         }
// //     };

// //  const toggleStatus = async (id, currentStatus) => {
// //         setUpdatingId(id);
// //         try {
// //             await api.patch(`/admin/courses/${id}`, { isActive: !currentStatus });
// //             setCourses(prev => prev.map(c => c._id === id ? { ...c, isActive: !currentStatus } : c));
// //         } catch (error) {
// //             console.error('Failed to toggle status:', error);
// //         } finally {
// //             setUpdatingId(null);
// //         }
// //     };

// // const deleteCourse = async (id) => {
// //         if (!window.confirm('Are you sure you want to delete this course?')) return;
// //         try {
// //             await api.delete(`/admin/courses/${id}`);
// //             setCourses(prev => prev.filter(c => c._id !== id));
// //         } catch (error) {
// //             console.error('Failed to delete course:', error);
// //         }
// //     };
    
// //     const columns = useMemo(() => [
// //         {
// //             header: 'Course Details',
// //             accessorKey: 'title',
// //             cell: ({ row }) => {
// //                 const c = row.original || {};
                
// //                 // Safe thumbnail
// //                 let thumbSrc = null;
// //                 if (c.thumbnail) {
// //                     const path = typeof c.thumbnail === 'object' 
// //                         ? (c.thumbnail.url || c.thumbnail.filename || '') 
// //                         : c.thumbnail;

// //                     if (path) {
// //                         if (path.startsWith('http')) {
// //                             thumbSrc = path;
// //                         } else if (path.startsWith('/')) {
// //                             thumbSrc = `${API_URL}${path}`;
// //                         } else {
// //                             thumbSrc = `${API_URL}/uploads/thumbnails/${path}`;
// //                         }
// //                     }
// //                 }

// //                 const titleText = getLangValue(c.title, 'en') || 'No Title';

// //                 // Safe category
// //                 let categoryDisplay = 'Uncategorized';
// //                 if (c.category) {
// //                     if (typeof c.category === 'object' && c.category !== null) {
// //                         categoryDisplay = c.category.name || getLangValue(c.category, 'en') || 'Uncategorized';
// //                     } else if (typeof c.category === 'string') {
// //                         categoryDisplay = c.category;
// //                     } else {
// //                         categoryDisplay = getLangValue(c.category, 'en') || 'Uncategorized';
// //                     }
// //                 }

// //                 return (
// //                     <div className="flex items-center gap-4">
// //                         <div className="w-16 h-10 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center shrink-0">
// //                             {thumbSrc ? (
// //                                 <img
// //                                     src={thumbSrc}
// //                                     alt={titleText}
// //                                     className="w-full h-full object-cover"
// //                                     loading="lazy"
// //                                     onError={(e) => { e.target.style.display = 'none'; }}
// //                                 />
// //                             ) : (
// //                                 <ImageIcon size={20} className="text-gray-300" />
// //                             )}
// //                         </div>
// //                         <div className="flex flex-col">
// //                             <span className="text-sm font-black text-gray-900 leading-tight tracking-tight">
// //                                 {titleText}
// //                             </span>
// //                             <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
// //                                 {c.language || '—'} • {categoryDisplay}
// //                             </span>
// //                         </div>
// //                     </div>
// //                 );
// //             }
// //         },

// //         // Instructor column (already safe in your last version)
// //         {
// //             header: 'Instructor',
// //             accessorKey: 'instructor',
// //             cell: ({ row }) => {
// //                 const inst = row.original?.instructor;
// //                 if (!inst) return <span className="text-xs text-gray-400">No Instructor</span>;

// //                 let name = 'Unknown';
// //                 if (typeof inst === 'string') name = inst;
// //                 else if (inst.name) {
// //                     name = typeof inst.name === 'string' ? inst.name : getLangValue(inst.name, 'en') || 'Unnamed';
// //                 } else {
// //                     name = getLangValue(inst, 'en') || 'Unnamed';
// //                 }

// //                 return (
// //                     <div className="flex items-center gap-2">
// //                         {inst.avatar && (
// //                             <img src={inst.avatar} alt={name} className="w-6 h-6 rounded-full object-cover" 
// //                                  onError={(e) => e.target.style.display = 'none'} />
// //                         )}
// //                         <span className="text-xs font-bold text-gray-700">{name}</span>
// //                     </div>
// //                 );
// //             }
// //         },

// //         // Duration, Price, Status, Actions — keep as they are (they look safe now)

// //         {
// //             header: 'Duration',
// //             accessorKey: 'duration',
// //             cell: ({ row }) => (
// //                 <div className="flex flex-col">
// //                     <span className="text-xs font-bold text-gray-700">
// //                         {row.original?.duration || 'N/A'}
// //                     </span>
// //                     <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest mt-0.5">
// //                         Course Length
// //                     </span>
// //                 </div>
// //             )
// //         },
// //         {
// //             header: 'Price',
// //             accessorKey: 'price',
// //             cell: ({ row }) => {
// //                 const c = row.original || {};
// //                 const priceValue = Number(c.price || 0);
// //                 const discountedValue = Number(c.discountedPrice || 0);
// //                 const hasDiscount = priceValue > 0 && discountedValue > 0 && discountedValue < priceValue;
// //                 const discountPercentValue = hasDiscount
// //                     ? calcDiscountPercentFromPrices(priceValue, discountedValue)
// //                     : null;
// //                 const displayPrice = hasDiscount ? discountedValue : (priceValue || '—');
// //                 return (
// //                     <div className="flex flex-col">
// //                         <span className="text-xs font-black text-gray-900">
// //                             ₹{displayPrice}
// //                         </span>
// //                         {hasDiscount && (
// //                             <div className="flex items-center gap-2 mt-0.5">
// //                                 <span className="text-[10px] text-gray-400 line-through font-bold">
// //                                     ₹{priceValue}
// //                                 </span>
// //                                 {discountPercentValue != null && (
// //                                     <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
// //                                         {discountPercentValue}% off
// //                                     </span>
// //                                 )}
// //                             </div>
// //                         )}
// //                     </div>
// //                 );
// //             }
// //         },
// //         {
// //             header: 'Status',
// //             accessorKey: 'isActive',
// //             cell: ({ row }) => {
// //                 const c = row.original || {};
// //                 const isUpdating = updatingId === c._id;
// //                 return (
// //                     <button
// //                         disabled={isUpdating || !hasPermission(user, 'courses:update')}
// //                         onClick={() => toggleStatus(c._id, !!c.isActive)}
// //                         className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all 
// //                             ${c.isActive ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'} 
// //                             ${isUpdating || !hasPermission(user, 'courses:update') ? 'opacity-50 cursor-not-allowed' : ''} ${isUpdating ? 'animate-pulse' : ''}`}
// //                     >
// //                         {c.isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
// //                         {c.isActive ? 'Active' : 'Inactive'}
// //                     </button>
// //                 );
// //             }
// //         },
// //         {
// //             header: '',
// //             id: 'actions',
// //             cell: ({ row }) => (
// //                 <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
// //                     {hasPermission(user, 'courses:update') && (
// //                         <button
// //                             onClick={() => handleOpenModal('edit', row.original)}
// //                             className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
// //                         >
// //                             <Settings2 size={18} />
// //                         </button>
// //                     )}
// //                 </div>
// //             )
// //         }
// //     ], [updatingId, API_URL]);

// //     // Table
// //     const table = useReactTable({
// //         data: courses,                    // ← must be array (your fetch already does this)
// //         columns,
// //         state: { globalFilter },
// //         onGlobalFilterChange: setGlobalFilter,
// //         globalFilterFn: (row, columnId, filterValue) => {
// //             const value = (filterValue || '').toLowerCase().trim();
// //             if (!value) return true;
// //             const course = row.original || {};
// //             return (
// //                 getLangValue(course.title, 'en').toLowerCase().includes(value) ||
// //                 getLangValue(course.description, 'en').toLowerCase().includes(value) ||
// //                 getLangValue(course.category, 'en').toLowerCase().includes(value) ||
// //                 getLangValue(course.instructor, 'en').toLowerCase().includes(value)
// //             );
// //         },
// //         getCoreRowModel: getCoreRowModel(),
// //         getFilteredRowModel: getFilteredRowModel(),
// //         getSortedRowModel: getSortedRowModel(),
// //         getPaginationRowModel: getPaginationRowModel(),
// //         initialState: { pagination: { pageSize: 10 } }
// //     });

// //     const handleThumbnailUpload = async (e) => {
// //         const file = e.target.files?.[0];
// //         if (!file) return;

// //         setUploadingThumbnail(true);

// //         try {
// //             const uploadPayload = new FormData();
// //             uploadPayload.append('file', file);

// //             const res = await api.post('/admin/media/upload', uploadPayload, {
// //                 headers: { 'Content-Type': 'multipart/form-data' }
// //             });

// //             console.log('Full upload response:', res.data);

// //             const uploaded = res.data.data || res.data;

// //             let previewUrl = URL.createObjectURL(file);

// //             if (uploaded?.fullUrl) {
// //                 previewUrl = uploaded.fullUrl;
// //             } else if (uploaded?.url) {
// //                 const cleanUrl = uploaded.url.startsWith('/') ? uploaded.url : `/${uploaded.url}`;
// //                 previewUrl = `${API_URL}${cleanUrl}`;
// //             }

// //             setFormData(prev => ({
// //                 ...prev,
// //                 thumbnail: uploaded._id || uploaded.filename || null,
// //                 thumbnailPreviewUrl: previewUrl.startsWith('https://') || previewUrl.startsWith('http://')
// //                     ? previewUrl
// //                     : `${API_URL}${previewUrl.startsWith('/') ? '' : '/'}${previewUrl}`
// //             }));
// //         } catch (err) {
// //             console.error('Upload error:', err);
// //             alert('Upload failed: ' + (err.response?.data?.message || err.message));
// //         } finally {
// //             setUploadingThumbnail(false);
// //         }
// //     };

    

// //     return (
// //         <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
// //             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
// //                 <div className="flex items-center gap-4">
// //                     <button onClick={fetchCourses} className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
// //                         <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
// //                     </button>
// //                     {hasPermission(user, 'courses:create') && (
// //                         <button onClick={() => handleOpenModal('create')} className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200">
// //                             <Plus size={18} strokeWidth={3} /> Create Course
// //                         </button>
// //                     )}
// //                 </div>
// //             </div>

// //             <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
// //                 <div className="p-8 border-b border-gray-50 bg-gray-50/30">
// //                     <div className="relative group max-w-2xl mx-auto">
// //                         <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all" size={20} />
// //                         <input
// //                             type="text"
// //                             placeholder="Search courses..."
// //                             className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 rounded-4xl outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
// //                             value={globalFilter ?? ''}
// //                             onChange={e => setGlobalFilter(e.target.value)}
// //                         />
// //                     </div>
// //                 </div>

// //                 <div className="overflow-x-auto min-h-[400px]">
// //                     <table className="w-full border-collapse">
// //                         <thead>
// //                             {table.getHeaderGroups().map(headerGroup => (
// //                                 <tr key={headerGroup.id} className="bg-white border-b border-gray-50">
// //                                     {headerGroup.headers.map(header => (
// //                                         <th key={header.id} className="px-10 py-7 text-left group/th cursor-pointer select-none" onClick={header.column.getToggleSortingHandler()}>
// //                                             <div className="flex items-center gap-3">
// //                                                 <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover/th:text-gray-900 transition-colors">
// //                                                     {flexRender(header.column.columnDef.header, header.getContext())}
// //                                                 </span>
// //                                                 {header.column.getIsSorted() && (header.column.getIsSorted() === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
// //                                             </div>
// //                                         </th>
// //                                     ))}
// //                                 </tr>
// //                             ))}
// //                         </thead>
// //                         <tbody className="divide-y divide-gray-50">
// //                             {loading ? (
// //                                 <tr><td colSpan="6" className="px-10 py-20 text-center text-gray-400">Loading...</td></tr>
// //                             ) : table.getRowModel().rows.length > 0 ? (
// //                                 table.getRowModel().rows.map(row => (
// //                                     <tr key={row.id} className="group hover:bg-gray-50/50 transition-all duration-300">
// //                                         {row.getVisibleCells().map(cell => (
// //                                             <td key={cell.id} className="px-10 py-6 whitespace-nowrap">
// //                                                 {flexRender(cell.column.columnDef.cell, cell.getContext())}
// //                                             </td>
// //                                         ))}
// //                                     </tr>
// //                                 ))
// //                             ) : (
// //                                 <tr><td colSpan="6" className="px-10 py-40 text-center"><h3 className="text-xl font-black text-gray-900">No courses found</h3></td></tr>
// //                             )}
// //                         </tbody>
// //                     </table>
// //                 </div>
// //             </div>

// //             {/* Modal */}
// //             <AnimatePresence>
// //                 {showModal && (
// //                     <div className="fixed inset-0 z-100 flex items-center justify-center p-4 md:p-6 overflow-hidden">
// //                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
// //                         <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
// //                             <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
// //                                 <div className="flex items-center gap-4">
// //                                     <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg"><Briefcase size={28} /></div>
// //                                     <div>
// //                                         <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{modalMode === 'create' ? 'Create New Course' : 'Edit Course'}</h2>
// //                                     </div>
// //                                 </div>
// //                                 <button onClick={() => setShowModal(false)} className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={24} /></button>
// //                             </div>

// //                             {/* Language switcher added here */}
// //                          <div className="px-8 py-4 bg-gray-50 border-b flex items-center justify-between">
// //                                 <div className="flex items-center gap-3">
// //                                     <Globe size={18} className="text-gray-600" />
// //                                     <span className="text-sm font-bold text-gray-700">Content Language</span>
// //                                 </div>
// //                                 <div className="flex gap-2">
// //                                     {LANGUAGES.map((lang) => (
// //                                         <LangTab key={lang.code} lang={lang} />
// //                                     ))}
// //                                 </div>
// //                             </div>

// //                             <div className="flex border-b border-gray-50 px-8 bg-gray-50/10 gap-4 overflow-x-auto">
// //                                 {[
// //                                     { id: 'basic', label: 'Basic Info', icon: PencilLine },
// //                                     { id: 'details', label: 'Details & Lists', icon: FileText },
// //                                     { id: 'lectures', label: 'Lectures', icon: Video },
// //                                     { id: 'instructor', label: 'Instructor', icon: User }
// //                                 ].map(tab => (
// //                                     <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-6 py-5 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id ? 'text-gray-900' : 'text-gray-400'}`}>
// //                                         <tab.icon size={16} /> {tab.label}
// //                                         {activeTab === tab.id && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-gray-900" />}
// //                                     </button>
// //                                 ))}
// //                             </div>

// //                             <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-8">
// //                                 {activeTab === 'basic' && (
// //                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
// //                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //                                            <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title *</label>
// //                                                 <input
// //                                                     type="text"
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
// //                                                    value={formData.title?.[activeLang] ?? ''}
// //                                                     onChange={(e) => updateTopLevelLang('title', e.target.value)}
// //                                                     required
// //                                                     placeholder={`Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                 />
// //                                             </div>

// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subtitle</label>
// //                                                 <input
// //                                                     type="text"
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
// //                                                     value={formData.subtitle?.[activeLang] ?? ''}
// //                                                     onChange={(e) => updateTopLevelLang('subtitle', e.target.value)}
// //                                                     placeholder={`Subtitle in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                 />
// //                                             </div>

// //                                             <div className="md:col-span-2 space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
// //                                                 <textarea
// //                                                     rows={4}
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all resize-y"
// //                                                     value={formData.description?.[activeLang] ?? ''}
// //                                                     onChange={(e) => updateTopLevelLang('description', e.target.value)}
// //                                                     placeholder={`Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                 />
// //                                             </div> 
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category *</label>
// //                                                 <select
// //     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
// //     value={formData.category}
// //     onChange={e => setFormData({ ...formData, category: e.target.value })}
// //     required
// // >
// //     <option value="">Select Category</option>
// //     {categories.map(cat => {
// //         const displayName = 
// //             typeof cat.name === 'string' 
// //                 ? cat.name 
// //                 : getLangValue(cat.name, 'en') || 'Unnamed Category';

// //         return (
// //             <option key={cat._id} value={cat._id}>
// //                 {displayName}
// //             </option>
// //         );
// //     })}
// // </select>
// //                                             </div>
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Level</label>
// //                                                 <select className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.level} onChange={e => setFormData({ ...formData, level: e.target.value })}>
// //                                                     <option value="beginner">Beginner</option>
// //                                                     <option value="intermediate">Intermediate</option>
// //                                                     <option value="advanced">Advanced</option>
// //                                                 </select>
// //                                             </div>
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Language</label>
// //                                                 <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" value={formData.language} onChange={e => setFormData({ ...formData, language: e.target.value })} />
// //                                             </div>
// //                                             <div className="space-y-2 md:col-span-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Duration</label>
// //                                                 <input type="text" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm" placeholder="e.g. 4 Weeks, 10 Days" value={formData.duration} onChange={e => setFormData({ ...formData, duration: e.target.value })} />
// //                                             </div>
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price *</label>
// //                                                 <input
// //                                                     type="number"
// //                                                     min="0"
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
// //                                                     value={formData.price}
// //                                                     onChange={e => {
// //                                                         const nextPrice = e.target.value;
// //                                                         setFormData(prev => {
// //                                                             const next = { ...prev, price: nextPrice };
// //                                                             const priceValue = Number(nextPrice) || 0;
// //                                                             const percentValue = toNumberOrNull(prev.discountPercent);
// //                                                             if (percentValue != null && percentValue > 0) {
// //                                                                 const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
// //                                                                 next.discountedPrice = computed != null ? String(computed) : '';
// //                                                             } else {
// //                                                                 const discountedValue = toNumberOrNull(prev.discountedPrice);
// //                                                                 if (discountedValue != null) {
// //                                                                     const percent = calcDiscountPercentFromPrices(priceValue, discountedValue);
// //                                                                     next.discountPercent = percent != null ? String(percent) : '';
// //                                                                 }
// //                                                                 if (discountedValue != null && discountedValue >= priceValue) {
// //                                                                     next.discountedPrice = '';
// //                                                                     next.discountPercent = '';
// //                                                                 }
// //                                                             }
// //                                                             return next;
// //                                                         });
// //                                                     }}
// //                                                     required
// //                                                 />
// //                                             </div>
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discount (%)</label>
// //                                                 <input
// //                                                     type="number"
// //                                                     min="0"
// //                                                     max="100"
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
// //                                                     value={formData.discountPercent}
// //                                                     onChange={e => {
// //                                                         const nextPercent = e.target.value;
// //                                                         setFormData(prev => {
// //                                                             const next = { ...prev, discountPercent: nextPercent };
// //                                                             const priceValue = Number(prev.price) || 0;
// //                                                             const percentValue = toNumberOrNull(nextPercent);
// //                                                             if (percentValue != null && percentValue > 0) {
// //                                                                 const computed = calcDiscountedPriceFromPercent(priceValue, percentValue);
// //                                                                 next.discountedPrice = computed != null ? String(computed) : '';
// //                                                             } else {
// //                                                                 next.discountedPrice = '';
// //                                                             }
// //                                                             return next;
// //                                                         });
// //                                                     }}
// //                                                     placeholder="e.g. 10"
// //                                                 />
// //                                             </div>
// //                                             <div className="space-y-2">
// //                                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discounted Price</label>
// //                                                 <input
// //                                                     type="number"
// //                                                     min="0"
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
// //                                                     value={formData.discountedPrice}
// //                                                     onChange={e => {
// //                                                         const nextDiscounted = e.target.value;
// //                                                         setFormData(prev => {
// //                                                             const next = { ...prev, discountedPrice: nextDiscounted };
// //                                                             const priceValue = Number(prev.price) || 0;
// //                                                             const discountedValue = toNumberOrNull(nextDiscounted);
// //                                                             const percent = discountedValue != null
// //                                                                 ? calcDiscountPercentFromPrices(priceValue, discountedValue)
// //                                                                 : null;
// //                                                             next.discountPercent = percent != null ? String(percent) : '';
// //                                                             if (discountedValue != null && discountedValue >= priceValue) {
// //                                                                 next.discountPercent = '';
// //                                                             }
// //                                                             return next;
// //                                                         });
// //                                                     }}
// //                                                 />
// //                                             </div>
// //                                         </div>

// //                                         {/* Thumbnail */}
// //                                         <div className="space-y-4">
// //                                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail</label>
                                                   
// //                                             {formData.thumbnailPreviewUrl && (
// //                                                 <div className="mb-4">
// //                                                     <p className="text-xs text-gray-500 font-bold mb-2">Selected Thumbnail:</p>
// //                                                      {console.log('Thumbnail preview URL:', formData)}
// //                                                     <img
// //                                                         src={`https://jivandarshan.life/backend/uploads/thumbnails/${formData.thumbnail}`}
// //                                                         alt="Thumbnail preview"
// //                                                         className="h-48 w-auto rounded-2xl object-cover border border-gray-100 shadow-md"
// //                                                         onError={(e) => {
// //                                                             console.error('Image failed to load from:', formData.thumbnailPreviewUrl);
// //                                                             e.target.onerror = null;
// //                                                             e.target.src = "";
// //                                                         }}
// //                                                     />
// //                                                 </div>
// //                                             )}

// //                                             <div className="flex flex-col gap-3">
// //                                                 <input
// //                                                     type="file"
// //                                                     accept="image/*"
// //                                                     onChange={handleThumbnailUpload}
// //                                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl font-bold text-sm file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-gray-900 file:text-white hover:file:bg-gray-800 cursor-pointer"
// //                                                     disabled={uploadingThumbnail}
// //                                                 />

// //                                                 {uploadingThumbnail && (
// //                                                     <p className="text-xs text-indigo-600 font-bold">Uploading thumbnail...</p>
// //                                                 )}
// //                                             </div>
// //                                         </div>
// //                                     </div>
// //                                 )}
// //                                     {activeTab === "details" && (
// //                                     <div className="space-y-8">
// //                                         {["whatYouWillLearn", "benefits", "whoIsThisFor"].map((field) => (
// //                                             <div key={field} className="space-y-4">
// //                                                 <div className="flex items-center justify-between">
// //                                                     <label className="text-sm font-black text-gray-700 uppercase tracking-wide">
// //                                                         {field.replace(/([A-Z])/g, " $1")}
// //                                                     </label>
// //                                                     <button
// //                                                         type="button"
// //                                                         onClick={() =>
// //                                                             setFormData((prev) => ({
// //                                                                 ...prev,
// //                                                                 [field]: [...prev[field], { en: "", hi: "", gu: "" }],
// //                                                             }))
// //                                                         }
// //                                                         className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
// //                                                     >
// //                                                         + Add Item
// //                                                     </button>
// //                                                 </div>

// //                                                 {formData[field].map((item, idx) => (
// //                                                     <div key={`${field}-${idx}`} className="flex gap-3 items-center">
// //                                                         <input
// //                                                             type="text"
// //                                                             className="flex-1 px-5 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
// //                                                           value={item?.[activeLang] ?? ''}
// //                                                             onChange={(e) => updateArrayLangItem(field, idx, e.target.value)}
// //                                                             placeholder={`Enter in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
// //                                                         />
// //                                                         <button
// //                                                             type="button"
// //                                                             onClick={() =>
// //                                                                 setFormData((prev) => ({
// //                                                                     ...prev,
// //                                                                     [field]: prev[field].filter((_, i) => i !== idx),
// //                                                                 }))
// //                                                             }
// //                                                             className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
// //                                                         >
// //                                                             <Trash2 size={18} />
// //                                                         </button>
// //                                                     </div>
// //                                                 ))}
// //                                             </div>
// //                                         ))}
// //                                     </div>
// //                                 )}

// //                               {activeTab === 'lectures' && (
// //                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
// //                                         <div className="flex justify-between items-center">
// //                                             <h3 className="font-bold">Course Sections</h3>
// //                                             <button
// //                                                 type="button"
// //                                                 onClick={() => setFormData({
// //                                                     ...formData,
// //                                                     sections: [...formData.sections, {
// //                                                         title: { en: '', hi: '', gu: '' },
// //                                                         order: formData.sections.length + 1,
// //                                                         lectures: []
// //                                                     }]
// //                                                 })}
// //                                                 className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
// //                                             >
// //                                                 + Add Section
// //                                             </button>
// //                                         </div>

// //                                         {formData.sections.map((section, sectionIndex) => (
// //                                             <div key={`section-${sectionIndex}`} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
// //                                                 <div className="flex justify-between items-center gap-4 mb-4">
// //                                                     <input
// //                                                       type="text"
// //                                                       placeholder={`Section Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                       value={section.title?.[activeLang] || ''}
// //                                                       onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
// //                                                       className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-400 outline-none"
// //                                                     />
// //                                                     {hasPermission(user, 'courses:delete') && (
// //                                                         <button
// //                                                           type="button"
// //                                                           onClick={() => {
// //                                                             const sections = formData.sections.filter((_, i) => i !== sectionIndex);
// //                                                             setFormData({ ...formData, sections });
// //                                                           }}
// //                                                           className="px-3 py-1 text-red-600 bg-red-50 rounded-lg text-xs"
// //                                                         >Delete Section</button>
// //                                                     )}
// //                                                 </div>

// //                                                 <div className="mb-3 text-xs text-gray-500 font-bold">Lectures in this Section</div>

// //                                                 {section.lectures?.map((lec, lecIdx) => (
// //                                                     <div key={`sec-${sectionIndex}-lec-${lecIdx}`} className="mb-3 p-3 rounded-xl border border-gray-200 bg-gray-50">
// //                                                         <div className="flex items-center justify-between gap-2 mb-2">
// //                                                             <span className="text-xs font-black">Lecture {lecIdx + 1}</span>
// //                                                             {hasPermission(user, 'courses:delete') && (
// //                                                                 <button
// //                                                                     type="button"
// //                                                                     onClick={() => {
// //                                                                         const sections = [...formData.sections];
// //                                                                         sections[sectionIndex].lectures = sections[sectionIndex].lectures.filter((_, i) => i !== lecIdx);
// //                                                                         setFormData({ ...formData, sections });
// //                                                                     }}
// //                                                                     className="text-red-600 text-xs"
// //                                                                 >Remove</button>
// //                                                             )}
// //                                                         </div>
// //                                                         <input
// //                                                             type="text"
// //                                                             placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                             className="w-full mb-2 px-3 py-2 text-sm border border-gray-200 rounded-lg"
// //                                                             value={(lec.title && lec.title[activeLang]) || ''}
// //                                                             onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'title', e.target.value)}
// //                                                         />
// //                                                         <textarea
// //                                                             rows={2}
// //                                                             placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label}`}
// //                                                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
// //                                                             value={(lec.description && lec.description[activeLang]) || ''}
// //                                                             onChange={(e) => updateSectionLectureLangField(sectionIndex, lecIdx, 'description', e.target.value)}
// //                                                         />
// //                                                     </div>
// //                                                 ))}

// //                                                 <button
// //                                                     type="button"
// //                                                     onClick={() => {
// //                                                         const sections = [...formData.sections];
// //                                                         const sectionItem = sections[sectionIndex] || { lectures: [] };
// //                                                         sectionItem.lectures = [...(sectionItem.lectures || []), {
// //                                                             title: { en: '', hi: '', gu: '' },
// //                                                             description: { en: '', hi: '', gu: '' },
// //                                                             duration: '',
// //                                                             video: null,
// //                                                             pdf: null,
// //                                                             exam: null,
// //                                                             whatsappGroupLink: '',
// //                                                             isActive: true,
// //                                                             order: (sectionItem.lectures?.length || 0) + 1
// //                                                         }];
// //                                                         sections[sectionIndex] = sectionItem;
// //                                                         setFormData({ ...formData, sections });
// //                                                     }}
// //                                                     className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold"
// //                                                 >+ Add Lecture in Section</button>
// //                                             </div>
// //                                         ))}

// //                                         <div className="flex justify-between items-center">
// //                                             <h3 className="font-bold">Flat Lecture List (backward compatible)</h3>
// //                                             <button type="button" onClick={() => setFormData({ ...formData, lectures: [...formData.lectures, { title: { en: '', hi: '', gu: '' }, description: { en: '', hi: '', gu: '' }, duration: '', video: null, pdf: null, exam: null, whatsappGroupLink: '', isActive: true }] })} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">+ Add Lecture/Exam Slot</button>
// //                                         </div>

// //                                         {formData.lectures.map((lec, index) => (
// //                                             <div key={index} className="p-5 bg-gray-50 rounded-2xl border border-gray-200 space-y-5 shadow-sm">
// //                                                 <div className="flex justify-between items-center">
// //                                                     <span className="font-black text-gray-500 text-sm">Item {index + 1}</span>
// //                                                     {hasPermission(user, 'courses:delete') && (
// //                                                         <button
// //                                                             type="button"
// //                                                             onClick={() => {
// //                                                                 const updated = formData.lectures.filter((_, i) => i !== index);
// //                                                                 setFormData({ ...formData, lectures: updated });
// //                                                             }}
// //                                                             className="text-red-500 hover:text-red-700"
// //                                                         >
// //                                                             <Trash2 size={18} />
// //                                                         </button>
// //                                                     )}
// //                                                 </div>

// //                                                 <input
// //                                                     type="text"
// //                                                     placeholder={`Lecture Title in ${LANGUAGES.find(l => l.code === activeLang)?.label} *`}
// //                                                     className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
// //                                                     value={getLangValue(lec.title,activeLang)}
// //                                                     onChange={(e) => updateLectureLangField(index, 'title', e.target.value)}
// //                                                     required
// //                                                 />

// //                                                 <textarea
// //                                                     placeholder={`Lecture Description in ${LANGUAGES.find(l => l.code === activeLang)?.label} (optional)`}
// //                                                     className="w-full px-5 py-3 bg-white rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium resize-y min-h-[80px]"
// //                                                     value={getLangValue(lec.description,activeLang)}
// //                                                     onChange={(e) => updateLectureLangField(index, 'description', e.target.value)}
// //                                                 />

// //                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //                                                     <div>
// //                                                         <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Duration</label>
// //                                                         <input
// //                                                             type="text"
// //                                                             placeholder="e.g. 45 min"
// //                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
// //                                                             value={lec.duration}
// //                                                             onChange={e => {
// //                                                                 const list = [...formData.lectures];
// //                                                                 list[index].duration = e.target.value;
// //                                                                 setFormData({ ...formData, lectures: list });
// //                                                             }}
// //                                                         />
// //                                                     </div>

// //                                                     <div>
// //                                                         <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">WhatsApp Group Link</label>
// //                                                         <input
// //                                                             type="url"
// //                                                             placeholder="optional link"
// //                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none"
// //                                                             value={lec.whatsappGroupLink || ''}
// //                                                             onChange={e => {
// //                                                                 const list = [...formData.lectures];
// //                                                                 list[index].whatsappGroupLink = e.target.value;
// //                                                                 setFormData({ ...formData, lectures: list });
// //                                                             }}
// //                                                         />
// //                                                     </div>
// //                                                 </div>

// //                                                 <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
// //                                                     {/* Video */}
// //                                                     <div className="space-y-2">
// //                                                         <label className="text-xs font-bold text-gray-500">Video</label>
// //                                                         <button
// //                                                             type="button"
// //                                                             onClick={() => openLibrary('video', index)}
// //                                                             className="w-full p-3 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 transition"
// //                                                         >
// //                                                             Select Video
// //                                                         </button>
// //                                                         {lec.videoDisplayName && (
// //                                                             <div className="mt-2 text-xs text-green-700 bg-green-50 p-2 rounded-lg">
// //                                                                 ✓ {lec.videoDisplayName}
// //                                                             </div>
// //                                                         )}
// //                                                     </div>

// //                                                     {/* PDF */}
// //                                                     <div className="space-y-2">
// //                                                         <label className="text-xs font-bold text-gray-500">PDF Notes</label>
// //                                                         <button
// //                                                             type="button"
// //                                                             onClick={() => openLibrary('pdf', index)}
// //                                                             className="w-full p-3 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition"
// //                                                         >
// //                                                             Select PDF
// //                                                         </button>
// //                                                         {lec.pdfDisplayName && (
// //                                                             <div className="mt-2 text-xs text-blue-700 bg-blue-50 p-2 rounded-lg">
// //                                                                 ✓ {lec.pdfDisplayName}
// //                                                             </div>
// //                                                         )}
// //                                                     </div>

// //                                                     {/* Exam Dropdown */}
// //                                                     <div className="space-y-2">
// //                                                         <label className="text-xs font-bold text-gray-500">Exam / Quiz</label>
// //                                                         <select
// //                                                             className="w-full px-4 py-3 bg-white rounded-xl text-sm border border-gray-200 focus:border-indigo-400 outline-none appearance-none"
// //                                                             value={lec.exam || ''}
// //                                                             onChange={(e) => {
// //                                                                 const list = [...formData.lectures];
// //                                                                 list[index].exam = e.target.value || null;
// //                                                                 const selectedExam = examsList.find(ex => ex._id === e.target.value);
// //                                                                 if (selectedExam) {
// //                                                                     list[index].examPreviewTitle = getLangValue(selectedExam.title) || 'Untitled';
// //                                                                 } else {
// //                                                                     list[index].examPreviewTitle = null;
// //                                                                 }
// //                                                                 setFormData({ ...formData, lectures: list });
// //                                                             }}
// //                                                         >
// //                                                             <option value="">No Exam Assigned</option>
// //                                                             {examsList.map((exam) => (
// //                                                                 <option key={exam._id} value={exam._id}>
// //                                                                     {getLangValue(exam.title) || 'Untitled Exam'}
// //                                                                     {exam.startDate && exam.endDate
// //                                                                         ? ` (${Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / 60000)} min)`
// //                                                                         : ''}
// //                                                                     {exam.totalMarks ? ` • ${exam.totalMarks} marks` : ''}
// //                                                                 </option>
// //                                                             ))}
// //                                                         </select>

// //                                                         {lec.examPreviewTitle && (
// //                                                             <div className="mt-2 text-xs text-purple-700 bg-purple-50 p-2 rounded-lg">
// //                                                                 ✓ {lec.examPreviewTitle}
// //                                                             </div>
// //                                                         )}
// //                                                     </div>
// //                                                 </div>

// //                                                 <div className="flex items-center gap-3 pt-2">
// //                                                     <input
// //                                                         type="checkbox"
// //                                                         checked={lec.isActive !== false}
// //                                                         onChange={e => {
// //                                                             const list = [...formData.lectures];
// //                                                             list[index].isActive = e.target.checked;
// //                                                             setFormData({ ...formData, lectures: list });
// //                                                         }}
// //                                                         className="w-4 h-4 text-indigo-600 rounded"
// //                                                     />
// //                                                     <span className="text-sm text-gray-600">Active</span>
// //                                                 </div>
// //                                             </div>
// //                                         ))}
// //                                     </div>
// //                                 )}

// //                                 {activeTab === 'instructor' && (
// //                                     <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
// //                                         <div className="space-y-2">
// //     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //         Select Instructor
// //     </label>
// //     <select
// //         className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm"
// //         value={formData.instructor}
// //         onChange={e => setFormData({ ...formData, instructor: e.target.value })}
// //         required
// //     >
// //         <option value="">Choose an Instructor</option>
// //         {teamMembers.map(member => {
// //             // Safety: handle both string and object cases
// //             const displayName =
// //                 typeof member.name === 'string'
// //                     ? member.name
// //                     : getLangValue(member.name, 'en') || 'Unnamed Instructor';

// //             const designationDisplay =
// //                 typeof member.designation === 'string'
// //                     ? member.designation
// //                     : getLangValue(member.designation, 'en') || '—';

// //             return (
// //                 <option key={member._id} value={member._id}>
// //                     {displayName} ({designationDisplay})
// //                 </option>
// //             );
// //         })}
// //     </select>
// // </div>
// //                                     </div>
// //                                 )}

// //                                <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
// //                   <div className="flex items-center gap-2">
// //                     <button
// //                       type="button"
// //                       onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
// //                       className={`w-10 h-6 p-1 rounded-full relative transition-colors ${
// //                         formData.isActive ? 'bg-green-500' : 'bg-gray-200'
// //                       }`}
// //                     >
// //                       <div
// //                         className={`w-4 h-4 bg-white rounded-full transition-all ${
// //                           formData.isActive ? 'translate-x-4' : ''
// //                         }`}
// //                       />
// //                     </button>
// //                     <span className="text-xs font-bold">{formData.isActive ? 'Active' : 'Draft'}</span>
// //                   </div>
// //                   <button
// //                     type="submit"
// //                     disabled={loading}
// //                     className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all disabled:opacity-50"
// //                   >
// //                     {loading ? 'Saving...' : modalMode === 'create' ? 'Create Course' : 'Save Changes'}
// //                   </button>
// //                 </div>
// //                             </form>
// //                         </motion.div>
// //                     </div>
// //                 )}
// //             </AnimatePresence>

// //             {/* Media Library Modal */}
// //             <AnimatePresence>
// //                 {showLibrary && (
// //                     <div className="fixed inset-0 z-110 flex items-center justify-center p-4 md:p-6 overflow-hidden">
// //                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLibrary(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
// //                         <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[85vh]">
// //                             <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
// //                                 <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Select {libraryType.toUpperCase()}</h2>
// //                                 <button onClick={() => setShowLibrary(false)} className="p-2 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"><XCircle size={20} /></button>
// //                             </div>
// //                             <div className="flex-1 overflow-hidden p-6">
// //                                 <MediaLibrary type={libraryType} onSelect={handleLibrarySelect} />
// //                             </div>
// //                         </motion.div>
// //                     </div>
// //                 )}
// //             </AnimatePresence>

// //             <style dangerouslySetInnerHTML={{
// //                 __html: `
// //                 .custom-scrollbar::-webkit-scrollbar { width: 6px; }
// //                 .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
// //                 .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
// //             `}} />
// //         </div>
// //     );
// // };

// // export default AdminCourses;
