
import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate } from "react-router-dom";
import programApi from "../services/programApi";
import { slugifyCode, unslugifyCode } from '../utils/slug';
import { getLocalized } from '../utils/localization';

import {
    BookOpen,
    CheckCircle,
    XCircle,
    Target,
    Utensils,
    FileText,
    Activity,
    Clock,
    Sparkles,
} from "lucide-react";
import DynamicPricingSelector from "../components/common/DynamicPricingSelector";
import { useLanguage } from "../context/LanguageContext";
import UpcomingPrograms from "../components/home/Card";

const coursesDetail = () => {

    const {slug, id } = useParams();
   
    const { t , language} = useLanguage();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [relatedPrograms, setRelatedPrograms] = useState([])
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      navigate("/programs");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        // 1. Fetch current course
        const originalCode = unslugifyCode(slug);
        const courseRes = await programApi.getPublicProgramByCode(originalCode, language);

        if (!courseRes.data || !courseRes.data.isActive) {
          throw new Error("Program not found or inactive");
        }

        setCourse(courseRes.data);

        // 2. Fetch related/upcoming programs (adjust endpoint as needed)
        // Option A: If you have a related endpoint
        // const relatedRes = await programApi.getRelatedPrograms(courseRes.data._id, language);
 
        // Option B: Fetch all upcoming and filter (simple fallback)
        const upcomingRes = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/site/programs/getHomeProgramm?lang=${language}`
        ); // ← adjust your real upcoming endpoint

        if (upcomingRes.ok) {
          const upcomingData = await upcomingRes.json();
          const all = upcomingData.data || upcomingData.programs || [];

          // Optional: filter out current course
          const filtered = all.filter(p => p._id !== courseRes.data._id);
          setRelatedPrograms(filtered.slice(0, 6)); // or shuffle if you want random
        }

      } catch (err) {
        console.error("Failed to load data:", err);
        setError(err.message || "Failed to load program");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, language, navigate]);
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-green-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-700 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-semibold">Loading Courses...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-green-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Courses Not Found
                    </h2>
                    <p className="text-gray-600">
                        The Courses you're looking for doesn't exist.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Helmet>
                <title>{`${course?.seoTitle || course?.name || "Program"} | Wellness Program | Jivan Darshan NDS`}</title>
                <meta name="description" content={course?.seoDescription || course?.description?.slice(0, 160) || "Join our transformative " + course?.name + " program."} data-rh="true" />
                <link rel="canonical" href={window.location.origin + "/programs/" + id} />
                <meta property="og:title" content={course?.seoTitle || course?.name} />
                <meta property="og:description" content={course?.seoDescription || course?.description?.slice(0, 160)} />
                <meta property="og:image" content={course?.thumbnail ? `${import.meta.env.VITE_API_URL}${course.thumbnail}` : ""} />
            </Helmet>
            {/* HERO */}
            <div
                className="relative text-white pb-10 pt-40"
                style={
                    course.thumbnail
                        ? {
                            backgroundImage: `linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.65)), url(${import.meta.env.VITE_API_URL}${course.thumbnail})`,
                            backgroundSize: "contain",
                            backgroundPosition: "center",
                        }
                        : {}
                }
            >
                <div className="max-w-6xl mb-0 mt-40 mx-auto px-4">
                    {/* <span className="inline-block mb-4 px-4 py-1 bg-white/20 rounded-full text-sm font-bold tracking-wide">
                        {course.code}
                    </span> */}
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        {course.name}
                    </h1>
                    <p className="text-lg text-green-200 max-w-3xl">
                        {course.description}
                    </p>
                </div>
            </div>

            {/* CONTENT */}
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* MAIN */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Philosophy */}
                        {course.philosophy && (
                            <Section
                                icon={<Sparkles />}
                                title="Our Philosophy"
                                color="green"
                            >
                                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                    {course.philosophy}
                                </p>
                            </Section>
                        )}

                        {/* Curriculum */}
                        {course.curriculum?.overview && (
                            <Section
                                icon={<BookOpen />}
                                title="Curriculum Overview"
                                color="emerald"
                            >
                                <div
                                    className="text-gray-700 leading-relaxed [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1 [&_p]:mb-4"
                                    dangerouslySetInnerHTML={{ __html: course.curriculum.overview }}
                                />
                            </Section>
                        )}

                        {/* Inclusions */}
                        {course.curriculum?.inclusions &&
                            (course.curriculum.inclusions.diet?.length > 0 ||
                                course.curriculum.inclusions.reports?.length > 0 ||
                                course.curriculum.inclusions.therapies?.length > 0 ||
                                course.curriculum.inclusions.consultationMinutesPerDay > 0) && (
                                <Section
                                    icon={<CheckCircle />}
                                    title="What's Included"
                                    color="green"
                                >
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {course.curriculum.inclusions.diet?.length > 0 && (
                                            <ListBlock
                                                icon={<Utensils />}
                                                title="Food"
                                                items={course.curriculum.inclusions.diet}
                                            />
                                        )}

                                        {course.curriculum.inclusions.reports?.length > 0 && (
                                            <ListBlock
                                                icon={<FileText />}
                                                title="Reports"
                                                items={course.curriculum.inclusions.reports}
                                            />
                                        )}

                                        {course.curriculum.inclusions.therapies?.length > 0 && (
                                            <div className="md:col-span-2">
                                                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                    <Activity size={18} />
                                                    Therapies
                                                </h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {course.curriculum.inclusions.therapies.map(
                                                        (t, i) => (
                                                            <span
                                                                key={i}
                                                                className="px-4 py-2 bg-green-50 text-green-800 rounded-full text-sm font-semibold"
                                                            >
                                                                {t}
                                                            </span>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {course.curriculum.inclusions.consultationMinutesPerDay >
                                            0 && (
                                                <div className="md:col-span-2 flex items-center gap-4 bg-green-50 p-4 rounded-xl">
                                                    <Clock className="text-green-700" />
                                                    <div>
                                                        <p className="font-bold text-gray-900">
                                                            Daily Consultation
                                                        </p>
                                                        <p className="text-green-700 font-semibold">
                                                            {
                                                                course.curriculum.inclusions
                                                                    .consultationMinutesPerDay
                                                            }{" "}
                                                            minutes / day
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                </Section>
                            )}

                        {/* Exclusions */}
                        {course.curriculum?.exclusions?.length > 0 && (
                            <Section
                                icon={<XCircle />}
                                title="Not Included"
                                color="red"
                            >
                                <ul className="space-y-2">
                                    {course.curriculum.exclusions.map((e, i) => (
                                        <li key={i} className="flex gap-2 text-gray-700">
                                            <XCircle size={16} className="text-red-500 mt-1" />
                                            {e}
                                        </li>
                                    ))}
                                </ul>
                            </Section>
                        )}

                        {/* Outcomes */}
                        {course.curriculum?.outcomes?.length > 0 && (
                            <Section
                                icon={<Target />}
                                title="Expected Outcomes"
                                color="green"
                            >
                                <ul className="space-y-3">
                                    {course.curriculum.outcomes.map((o, i) => (
                                        <li key={i} className="flex gap-3 font-medium">
                                            <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-green-900 text-white text-xs">
                                                {i + 1}
                                            </span>
                                            {o}
                                        </li>
                                    ))}
                                </ul>
                            </Section>
                        )}

                        {/* Notes */}
                     {course.notes?.length > 0 && (
  <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
    <h3 className="font-bold mb-3"> Important Notes</h3>
    <ul className="space-y-2 text-sm text-gray-700">
    
      {(() => {
        let selectedNote = null;

        if (language === 'gu') {
   
          selectedNote = course.notes[2];
        } else if (language === 'hi') {
          selectedNote = course.notes[1];
        } else {
          selectedNote = course.notes[0]; // English default
        }

        if (typeof selectedNote === 'string' && selectedNote.trim() !== '') {
          return <li>• {selectedNote}</li>;
        }

        const fallbackNote = course.notes.find(note => typeof note === 'string' && note.trim() !== '');
        if (fallbackNote) {
          return <li>• {fallbackNote}</li>;
        }

        return null;
      })()}
    </ul>
  </div>
)}

                        {/* Static Note from Translation */}
                        <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-6 mt-6">
                            <h3 className="font-bold mb-3 text-green-900 text-lg">{t('Courses.ImportantNote')}</h3>
                            <p className="text-sm text-gray-700">
                                {t('Courses.Notes')}
                            </p>
                        </div>
                    </div>

                    {/* SIDEBAR */}
                    <div className="lg:col-span-1">
                        <div className="lg:sticky lg:top-8">
                            <DynamicPricingSelector
                                coursesId={course._id}
                                courses={course}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <UpcomingPrograms programs={relatedPrograms} />
        </div>
    );
};

/* ---------------- COMPONENTS ---------------- */

const Section = ({ icon, title, children }) => (
    <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-700">
                {icon}
            </div>
            <h2 className="text-2xl font-bold">{title}</h2>
        </div>
        {children}
    </div>
);

const ListBlock = ({ icon, title, items }) => (
    <div>
        <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            {icon}
            {title}
        </h4>
        <ul className="space-y-2">
            {items.map((item, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                    <CheckCircle size={16} className="text-green-600 mt-1" />
                    {item}
                </li>
            ))}
        </ul>
    </div>
);

export default coursesDetail;


// import React, { useState, useEffect } from "react";
// import { Helmet } from "react-helmet-async";
// import { useParams, useNavigate } from "react-router-dom";
// import programApi from "../services/programApi";
// import { slugifyCode, unslugifyCode } from '../utils/slug';
// import { getLocalized } from '../utils/localization';

// import {
//     BookOpen,
//     CheckCircle,
//     XCircle,
//     Target,
//     Utensils,
//     FileText,
//     Activity,
//     Clock,
//     Sparkles,
// } from "lucide-react";
// import DynamicPricingSelector from "../components/common/DynamicPricingSelector";
// import { useLanguage } from "../context/LanguageContext";
// import UpcomingPrograms from "../components/home/Card";

// const coursesDetail = () => {

//     const {slug, id } = useParams();
   
//     const { t , language} = useLanguage();
//     const navigate = useNavigate();
//     const [course, setCourse] = useState(null);
//     const [relatedPrograms, setRelatedPrograms] = useState([])
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);

//   useEffect(() => {
//     if (!slug) {
//       navigate("/programs");
//       return;
//     }

//     const fetchData = async () => {
//       setLoading(true);
//       setError(null);

//       try {
//         // 1. Fetch current course
//         const originalCode = unslugifyCode(slug);
//         const courseRes = await programApi.getPublicProgramByCode(originalCode, language);

//         if (!courseRes.data || !courseRes.data.isActive) {
//           throw new Error("Program not found or inactive");
//         }

//         setCourse(courseRes.data);

//         // 2. Fetch related/upcoming programs (adjust endpoint as needed)
//         // Option A: If you have a related endpoint
//         // const relatedRes = await programApi.getRelatedPrograms(courseRes.data._id, language);
 
//         // Option B: Fetch all upcoming and filter (simple fallback)
//         const upcomingRes = await fetch(
//           `${import.meta.env.VITE_API_URL}/api/v1/site/programs/getHomeProgramm?lang=${language}`
//         ); // ← adjust your real upcoming endpoint

//         if (upcomingRes.ok) {
//           const upcomingData = await upcomingRes.json();
//           const all = upcomingData.data || upcomingData.programs || [];

//           // Optional: filter out current course
//           const filtered = all.filter(p => p._id !== courseRes.data._id);
//           setRelatedPrograms(filtered.slice(0, 6)); // or shuffle if you want random
//         }

//       } catch (err) {
//         console.error("Failed to load data:", err);
//         setError(err.message || "Failed to load program");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [slug, language, navigate]);
//     if (loading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-green-50">
//                 <div className="text-center">
//                     <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-700 mx-auto mb-4"></div>
//                     <p className="text-gray-600 font-semibold">Loading Courses...</p>
//                 </div>
//             </div>
//         );
//     }

//     if (!course) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-green-50">
//                 <div className="text-center">
//                     <h2 className="text-2xl font-bold text-gray-900 mb-2">
//                         Courses Not Found
//                     </h2>
//                     <p className="text-gray-600">
//                         The Courses you're looking for doesn't exist.
//                     </p>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen">
//             <Helmet>
//                 <title>{`${course?.name || "Program"} | Wellness Program | Jivan Darshan NDS`}</title>
//                 <meta name="description" content={course?.description?.slice(0, 160) || "Join our transformative " + course?.name + " program."} data-rh="true" />
//                 <link rel="canonical" href={window.location.origin + "/programs/" + id} />
//                 <meta property="og:title" content={course?.name} />
//                 <meta property="og:description" content={course?.description?.slice(0, 160)} />
//                 <meta property="og:image" content={course?.thumbnail ? `${import.meta.env.VITE_API_URL}${course.thumbnail}` : ""} />
//             </Helmet>
//             {/* HERO */}
//             <div
//                 className="relative text-white pb-10 pt-40"
//                 style={
//                     course.thumbnail
//                         ? {
//                             backgroundImage: `linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.65)), url(${import.meta.env.VITE_API_URL}${course.thumbnail})`,
//                             backgroundSize: "contain",
//                             backgroundPosition: "center",
//                         }
//                         : {}
//                 }
//             >
//                 <div className="max-w-6xl mb-0 mt-40 mx-auto px-4">
//                     {/* <span className="inline-block mb-4 px-4 py-1 bg-white/20 rounded-full text-sm font-bold tracking-wide">
//                         {course.code}
//                     </span> */}
//                     <h1 className="text-4xl md:text-5xl font-bold mb-4">
//                         {course.name}
//                     </h1>
//                     <p className="text-lg text-green-200 max-w-3xl">
//                         {course.description}
//                     </p>
//                 </div>
//             </div>

//             {/* CONTENT */}
//             <div className="max-w-6xl mx-auto px-4 py-12">
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
//                     {/* MAIN */}
//                     <div className="lg:col-span-2 space-y-8">
//                         {/* Philosophy */}
//                         {course.philosophy && (
//                             <Section
//                                 icon={<Sparkles />}
//                                 title="Our Philosophy"
//                                 color="green"
//                             >
//                                 <p className="text-gray-700 leading-relaxed whitespace-pre-line">
//                                     {course.philosophy}
//                                 </p>
//                             </Section>
//                         )}

//                         {/* Curriculum */}
//                         {course.curriculum?.overview && (
//                             <Section
//                                 icon={<BookOpen />}
//                                 title="Curriculum Overview"
//                                 color="emerald"
//                             >
//                                 <div
//                                     className="text-gray-700 leading-relaxed [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1 [&_p]:mb-4"
//                                     dangerouslySetInnerHTML={{ __html: course.curriculum.overview }}
//                                 />
//                             </Section>
//                         )}

//                         {/* Inclusions */}
//                         {course.curriculum?.inclusions &&
//                             (course.curriculum.inclusions.diet?.length > 0 ||
//                                 course.curriculum.inclusions.reports?.length > 0 ||
//                                 course.curriculum.inclusions.therapies?.length > 0 ||
//                                 course.curriculum.inclusions.consultationMinutesPerDay > 0) && (
//                                 <Section
//                                     icon={<CheckCircle />}
//                                     title="What's Included"
//                                     color="green"
//                                 >
//                                     <div className="grid md:grid-cols-2 gap-6">
//                                         {course.curriculum.inclusions.diet?.length > 0 && (
//                                             <ListBlock
//                                                 icon={<Utensils />}
//                                                 title="Food"
//                                                 items={course.curriculum.inclusions.diet}
//                                             />
//                                         )}

//                                         {course.curriculum.inclusions.reports?.length > 0 && (
//                                             <ListBlock
//                                                 icon={<FileText />}
//                                                 title="Reports"
//                                                 items={course.curriculum.inclusions.reports}
//                                             />
//                                         )}

//                                         {course.curriculum.inclusions.therapies?.length > 0 && (
//                                             <div className="md:col-span-2">
//                                                 <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
//                                                     <Activity size={18} />
//                                                     Therapies
//                                                 </h4>
//                                                 <div className="flex flex-wrap gap-2">
//                                                     {course.curriculum.inclusions.therapies.map(
//                                                         (t, i) => (
//                                                             <span
//                                                                 key={i}
//                                                                 className="px-4 py-2 bg-green-50 text-green-800 rounded-full text-sm font-semibold"
//                                                             >
//                                                                 {t}
//                                                             </span>
//                                                         )
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {course.curriculum.inclusions.consultationMinutesPerDay >
//                                             0 && (
//                                                 <div className="md:col-span-2 flex items-center gap-4 bg-green-50 p-4 rounded-xl">
//                                                     <Clock className="text-green-700" />
//                                                     <div>
//                                                         <p className="font-bold text-gray-900">
//                                                             Daily Consultation
//                                                         </p>
//                                                         <p className="text-green-700 font-semibold">
//                                                             {
//                                                                 course.curriculum.inclusions
//                                                                     .consultationMinutesPerDay
//                                                             }{" "}
//                                                             minutes / day
//                                                         </p>
//                                                     </div>
//                                                 </div>
//                                             )}
//                                     </div>
//                                 </Section>
//                             )}

//                         {/* Exclusions */}
//                         {course.curriculum?.exclusions?.length > 0 && (
//                             <Section
//                                 icon={<XCircle />}
//                                 title="Not Included"
//                                 color="red"
//                             >
//                                 <ul className="space-y-2">
//                                     {course.curriculum.exclusions.map((e, i) => (
//                                         <li key={i} className="flex gap-2 text-gray-700">
//                                             <XCircle size={16} className="text-red-500 mt-1" />
//                                             {e}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </Section>
//                         )}

//                         {/* Outcomes */}
//                         {course.curriculum?.outcomes?.length > 0 && (
//                             <Section
//                                 icon={<Target />}
//                                 title="Expected Outcomes"
//                                 color="green"
//                             >
//                                 <ul className="space-y-3">
//                                     {course.curriculum.outcomes.map((o, i) => (
//                                         <li key={i} className="flex gap-3 font-medium">
//                                             <span className="w-6 h-6 flex items-center justify-center rounded-lg bg-green-900 text-white text-xs">
//                                                 {i + 1}
//                                             </span>
//                                             {o}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </Section>
//                         )}

//                         {/* Notes */}
//                      {course.notes?.length > 0 && (
//   <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
//     <h3 className="font-bold mb-3"> Important Notes</h3>
//     <ul className="space-y-2 text-sm text-gray-700">
    
//       {(() => {
//         let selectedNote = null;

//         if (language === 'gu') {
   
//           selectedNote = course.notes[2];
//         } else if (language === 'hi') {
//           selectedNote = course.notes[1];
//         } else {
//           selectedNote = course.notes[0]; // English default
//         }

//         if (typeof selectedNote === 'string' && selectedNote.trim() !== '') {
//           return <li>• {selectedNote}</li>;
//         }

//         const fallbackNote = course.notes.find(note => typeof note === 'string' && note.trim() !== '');
//         if (fallbackNote) {
//           return <li>• {fallbackNote}</li>;
//         }

//         return null;
//       })()}
//     </ul>
//   </div>
// )}

//                         {/* Static Note from Translation */}
//                         <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-6 mt-6">
//                             <h3 className="font-bold mb-3 text-green-900 text-lg">{t('Courses.ImportantNote')}</h3>
//                             <p className="text-sm text-gray-700">
//                                 {t('Courses.Notes')}
//                             </p>
//                         </div>
//                     </div>

//                     {/* SIDEBAR */}
//                     <div className="lg:col-span-1">
//                         <div className="lg:sticky lg:top-8">
//                             <DynamicPricingSelector
//                                 coursesId={course._id}
//                                 courses={course}
//                             />
//                         </div>
//                     </div>
//                 </div>
//             </div>
//             <UpcomingPrograms programs={relatedPrograms} />
//         </div>
//     );
// };

// /* ---------------- COMPONENTS ---------------- */

// const Section = ({ icon, title, children }) => (
//     <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
//         <div className="flex items-center gap-3 mb-6">
//             <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-700">
//                 {icon}
//             </div>
//             <h2 className="text-2xl font-bold">{title}</h2>
//         </div>
//         {children}
//     </div>
// );

// const ListBlock = ({ icon, title, items }) => (
//     <div>
//         <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
//             {icon}
//             {title}
//         </h4>
//         <ul className="space-y-2">
//             {items.map((item, i) => (
//                 <li key={i} className="flex gap-2 text-gray-700">
//                     <CheckCircle size={16} className="text-green-600 mt-1" />
//                     {item}
//                 </li>
//             ))}
//         </ul>
//     </div>
// );

// export default coursesDetail;
