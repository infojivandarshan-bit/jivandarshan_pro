import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, Clock, Loader2, AlertCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { slugifyCode } from '../utils/slug';
const BASE_URL = import.meta.env.VITE_API_URL 
const API_BASE = `${BASE_URL}/api/v1/site/enrollments/my-enrollments`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    console.error('No auth token found');
    return { 'Content-Type': 'application/json' };
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

const MyEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const getEnrollmentType = (enroll) => enroll?.type || enroll?.enrolledItemType || '';

  const getEnrollmentItem = (enroll) =>
    enroll?.event || enroll?.course || enroll?.program || enroll?.disease || enroll?.item || null;

  const getEnrollmentTitle = (enroll) =>
    enroll?.title ||
    enroll?.courseTitle ||
    enroll?.enrolledItemTitle ||
    getEnrollmentItem(enroll)?.name ||
    getEnrollmentItem(enroll)?.title ||
    'Enrollment';

  const getItemSlugOrId = (obj) => obj?.slug || obj?._id || obj?.id || null;

  const getEnrollmentUrl = (enroll) => {
    const type = getEnrollmentType(enroll);
    const item = getEnrollmentItem(enroll);

    if (type === 'event') {
      const key = getItemSlugOrId(enroll?.event || item);
      return key ? `/events/${key}` : '/';
    }
    if (type === 'program') {
      const code = (enroll?.program?.code || item?.code || '').toString();
      if (code) return `/programs/${slugifyCode(code)}`;
      const fallback = getItemSlugOrId(enroll?.program || item);
      return fallback ? `/programs/${fallback}` : '/';
    }
    if (type === 'disease') {
      const key = getItemSlugOrId(enroll?.disease || item);
      return key ? `/diseases/${key}` : '/';
    }
    if (type === 'course') {
      const courseKey = getItemSlugOrId(enroll?.course || item);
      if (!courseKey) return '/';

      const notes = (enroll?.notes || '').toString().toLowerCase();
      const isLms = notes.includes('lms course enrollment');

      return isLms ? `/lms-courses/${courseKey}` : `/course/${courseKey}`;
    }
    
    if (type === 'ebook') {
      const ebookKey = getItemSlugOrId(enroll?.ebook || item);
      return ebookKey ? `/ebooks/${ebookKey}` : '/';
    }

    return '/';
  };

  const resolveThumbnailUrl = (thumbnail) => {
    if (!thumbnail) return null;
    if (typeof thumbnail !== 'string') return null;
    if (thumbnail.startsWith('http://') || thumbnail.startsWith('https://')) return thumbnail;

    const base = String(BASE_URL || '').replace(/\/+$/, '');
    let path = String(thumbnail || '')
      .replace(/\\/g, '/')
      .replace(/^\/+/, '');
    if (!base || !path) return null;

    // Some LMS courses store only the filename (e.g. "abc.jpg") instead of a full "/uploads/..." path.
    // In that case, assume it lives under uploads/thumbnails.
    if (!path.includes('/')) {
      path = `uploads/thumbnails/${path}`;
    }

    return `${base}/${path}`;
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(API_BASE, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error(t("enrollments.session_expired"));
        }
        throw new Error(t("enrollments.error"));
      }

      const data = await res.json();
      setEnrollments(data.data || data.enrollments || []); // adjust based on your API response shape
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong');
      toast.error(err.message || 'Could not load enrollments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-700 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">{t("enrollments.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-3">{t("enrollments.oops")}</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchEnrollments}
            className="px-6 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800 transition"
          >
            {t("enrollments.try_again")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-6">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-400 hover:text-green-900 transition-colors font-bold text-sm uppercase tracking-widest mb-4"
            >
              <ArrowLeft size={16} strokeWidth={3} /> {t("enrollments.back")}
            </button>
            <h1 className="text-43xl md:text-5xl font-bold text-gray-900 tracking-tighter uppercase leading-none">
               <span className="text-green-900">{t("auth.profile.my_enrollments")}</span>
            </h1>
          </div>
          <div className="hidden md:block">
            <div className="w-14 h-14 bg-green-900 rounded-lg flex items-center justify-center text-white shadow-2xl shadow-green-900/20">
              <Calendar size={28} className="fill-white" />
            </div>
          </div>
        </div>

        {enrollments.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-12 text-center border border-gray-100 shadow-sm">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
             {t("enrollments.empty_title")}
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {t("enrollments.empty_desc")}
            </p>
            <button
              onClick={() => navigate('/programs')}
              className="px-8 py-4 bg-green-700 text-white rounded-lg font-bold hover:bg-green-800 transition shadow-lg"
            >
             {t("enrollments.browse_programs")}
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enroll) => {
              const item = getEnrollmentItem(enroll);
              const detailUrl = getEnrollmentUrl(enroll);
              const title = getEnrollmentTitle(enroll);
              const thumbUrl = resolveThumbnailUrl(item?.thumbnail);

              return (
                <motion.div
                  key={enroll._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group"
                >
                  {/* Image / Placeholder */}
                  <div className="h-48 bg-linear-to-br from-green-50 to-green-100 flex items-center justify-center relative">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                    ) : null}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                      <CheckCircle className="text-white w-16 h-16" />
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                      {title}
                    </h3>

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>
                        Enrolled on{' '}
                        {new Date(enroll.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      <CheckCircle size={14} />
                     {enroll?.price > 0 
    ? `₹${Number(enroll.price).toLocaleString('en-IN')}`
    : t('common.as_per_consultation') || 'As per consultation'}
                    </div>

                    {enroll.status && (
                      <div className="inline-flex items-center gap-1.5 ms-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium capitalize">
                        <Clock size={14} />
                        {enroll.status}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      if (!detailUrl || detailUrl === '/') return;
                      navigate(detailUrl);
                    }}

                    className="w-full py-3 bg-green-900 hover:bg-green-800 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                  >
                    {t("home.books.view_details")}
                    <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEnrollments;



// import React, { useState, useEffect } from 'react';
// import { Calendar, CheckCircle, Clock, Loader2, AlertCircle, ChevronRight, ArrowLeft } from 'lucide-react';
// import { motion } from 'framer-motion';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-hot-toast';
// import { useLanguage } from '../context/LanguageContext';
// import { slugifyCode } from '../utils/slug';
// const BASE_URL = import.meta.env.VITE_API_URL 
// const API_BASE = `${BASE_URL}/api/v1/site/enrollments/my-enrollments`;

// const getAuthHeaders = () => {
//   const token = localStorage.getItem('token');
//   if (!token) {
//     console.error('No auth token found');
//     return { 'Content-Type': 'application/json' };
//   }
//   return {
//     'Authorization': `Bearer ${token}`,
//     'Content-Type': 'application/json'
//   };
// };

// const MyEnrollments = () => {
//   const [enrollments, setEnrollments] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const navigate = useNavigate();
//   const { t } = useLanguage();

//   const getEnrollmentType = (enroll) => enroll?.type || enroll?.enrolledItemType || '';

//   const getEnrollmentItem = (enroll) =>
//     enroll?.event || enroll?.course || enroll?.program || enroll?.disease || enroll?.item || null;

//   const getEnrollmentTitle = (enroll) =>
//     enroll?.title ||
//     enroll?.courseTitle ||
//     enroll?.enrolledItemTitle ||
//     getEnrollmentItem(enroll)?.name ||
//     getEnrollmentItem(enroll)?.title ||
//     'Enrollment';

//   const getItemSlugOrId = (obj) => obj?.slug || obj?._id || obj?.id || null;

//   const getEnrollmentUrl = (enroll) => {
//     const type = getEnrollmentType(enroll);
//     const item = getEnrollmentItem(enroll);

//     if (type === 'event') {
//       const key = getItemSlugOrId(enroll?.event || item);
//       return key ? `/events/${key}` : '/';
//     }
//     if (type === 'program') {
//       const code = (enroll?.program?.code || item?.code || '').toString();
//       if (code) return `/programs/${slugifyCode(code)}`;
//       const fallback = getItemSlugOrId(enroll?.program || item);
//       return fallback ? `/programs/${fallback}` : '/';
//     }
//     if (type === 'disease') {
//       const key = getItemSlugOrId(enroll?.disease || item);
//       return key ? `/diseases/${key}` : '/';
//     }
//     if (type === 'course') {
//       const courseKey = getItemSlugOrId(enroll?.course || item);
//       if (!courseKey) return '/';

//       const notes = (enroll?.notes || '').toString().toLowerCase();
//       const isLms = notes.includes('lms course enrollment');

//       return isLms ? `/lms-courses/${courseKey}` : `/course/${courseKey}`;
//     }

//     return '/';
//   };

//   const resolveThumbnailUrl = (thumbnail) => {
//     if (!thumbnail) return null;
//     if (typeof thumbnail !== 'string') return null;
//     if (thumbnail.startsWith('http://') || thumbnail.startsWith('https://')) return thumbnail;

//     const base = String(BASE_URL || '').replace(/\/+$/, '');
//     let path = String(thumbnail || '')
//       .replace(/\\/g, '/')
//       .replace(/^\/+/, '');
//     if (!base || !path) return null;

//     // Some LMS courses store only the filename (e.g. "abc.jpg") instead of a full "/uploads/..." path.
//     // In that case, assume it lives under uploads/thumbnails.
//     if (!path.includes('/')) {
//       path = `uploads/thumbnails/${path}`;
//     }

//     return `${base}/${path}`;
//   };

//   useEffect(() => {
//     fetchEnrollments();
//   }, []);

//   const fetchEnrollments = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const res = await fetch(API_BASE, {
//         method: 'GET',
//         headers: getAuthHeaders(),
//       });

//       if (!res.ok) {
//         if (res.status === 401) {
//           throw new Error(t("enrollments.session_expired"));
//         }
//         throw new Error(t("enrollments.error"));
//       }

//       const data = await res.json();
//       setEnrollments(data.data || data.enrollments || []); // adjust based on your API response shape
//     } catch (err) {
//       console.error(err);
//       setError(err.message || 'Something went wrong');
//       toast.error(err.message || 'Could not load enrollments');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <Loader2 className="w-12 h-12 text-green-700 animate-spin mx-auto mb-4" />
//           <p className="text-gray-600 font-medium">{t("enrollments.loading")}</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
//         <div className="text-center max-w-md">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold text-gray-900 mb-3">{t("enrollments.oops")}</h2>
//           <p className="text-gray-600 mb-6">{error}</p>
//           <button
//             onClick={fetchEnrollments}
//             className="px-6 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800 transition"
//           >
//             {t("enrollments.try_again")}
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-6">
//       <div className="max-w-5xl mx-auto">

//         {/* Header */}
//         <div className="flex items-center justify-between mb-12">
//           <div>
//             <button
//               onClick={() => navigate(-1)}
//               className="flex items-center gap-2 text-gray-400 hover:text-green-900 transition-colors font-bold text-sm uppercase tracking-widest mb-4"
//             >
//               <ArrowLeft size={16} strokeWidth={3} /> {t("enrollments.back")}
//             </button>
//             <h1 className="text-43xl md:text-5xl font-bold text-gray-900 tracking-tighter uppercase leading-none">
//                <span className="text-green-900">{t("auth.profile.my_enrollments")}</span>
//             </h1>
//           </div>
//           <div className="hidden md:block">
//             <div className="w-14 h-14 bg-green-900 rounded-lg flex items-center justify-center text-white shadow-2xl shadow-green-900/20">
//               <Calendar size={28} className="fill-white" />
//             </div>
//           </div>
//         </div>

//         {enrollments.length === 0 ? (
//           <div className="bg-white rounded-[2.5rem] p-12 text-center border border-gray-100 shadow-sm">
//             <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-6" />
//             <h3 className="text-2xl font-bold text-gray-800 mb-3">
//              {t("enrollments.empty_title")}
//             </h3>
//             <p className="text-gray-600 mb-8 max-w-md mx-auto">
//               {t("enrollments.empty_desc")}
//             </p>
//             <button
//               onClick={() => navigate('/programs')}
//               className="px-8 py-4 bg-green-700 text-white rounded-lg font-bold hover:bg-green-800 transition shadow-lg"
//             >
//              {t("enrollments.browse_programs")}
//             </button>
//           </div>
//         ) : (
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {enrollments.map((enroll) => {
//               const item = getEnrollmentItem(enroll);
//               const detailUrl = getEnrollmentUrl(enroll);
//               const title = getEnrollmentTitle(enroll);
//               const thumbUrl = resolveThumbnailUrl(item?.thumbnail);

//               return (
//                 <motion.div
//                   key={enroll._id}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group"
//                 >
//                   {/* Image / Placeholder */}
//                   <div className="h-48 bg-linear-to-br from-green-50 to-green-100 flex items-center justify-center relative">
//                     {thumbUrl ? (
//                       <img
//                         src={thumbUrl}
//                         alt={title}
//                         className="w-full h-full object-cover group-hover:scale-105 transition-transform"
//                         onError={(e) => (e.target.style.display = 'none')}
//                       />
//                     ) : null}
//                     <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
//                       <CheckCircle className="text-white w-16 h-16" />
//                     </div>
//                   </div>

//                   <div className="p-6">
//                     <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
//                       {title}
//                     </h3>

//                   <div className="space-y-3 text-sm text-gray-600">
//                     <div className="flex items-center gap-2">
//                       <Calendar size={16} />
//                       <span>
//                         Enrolled on{' '}
//                         {new Date(enroll.createdAt).toLocaleDateString('en-IN', {
//                           day: 'numeric',
//                           month: 'short',
//                           year: 'numeric'
//                         })}
//                       </span>
//                     </div>

//                     <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
//                       <CheckCircle size={14} />
//                      {enroll?.price > 0 
//     ? `₹${Number(enroll.price).toLocaleString('en-IN')}`
//     : t('common.as_per_consultation') || 'As per consultation'}
//                     </div>

//                     {enroll.status && (
//                       <div className="inline-flex items-center gap-1.5 ms-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium capitalize">
//                         <Clock size={14} />
//                         {enroll.status}
//                       </div>
//                     )}
//                   </div>

//                   <button
//                     onClick={() => {
//                       if (!detailUrl || detailUrl === '/') return;
//                       navigate(detailUrl);
//                     }}

//                     className="w-full py-3 bg-green-900 hover:bg-green-800 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
//                   >
//                     {t("home.books.view_details")}
//                     <ChevronRight size={18} />
//                   </button>
//                 </div>
//               </motion.div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default MyEnrollments;
