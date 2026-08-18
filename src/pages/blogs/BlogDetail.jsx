import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Heart, MessageCircle, User, ArrowLeft, Calendar, Tag, Loader } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext"; // ← import here
import { slugifyTitle } from "../../utils/slug";

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '')

const BlogDetail = () => {
  const { language } = useLanguage(); // ← use 'language' (or 'lang' if you renamed it)
  const { slug } = useParams();       // note: you had { slug, id } but id was not used
  const { state } = useLocation();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadArticle = async () => {
      setLoading(true);
      setError(null);

      try {
        let articleData = null;

        // Priority 1: Fast fetch by ID if available from state
        if (state?.blogId) {
          const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/v1/site/blogs/${state.blogId}?lang=${language || 'en'}`
          );
          if (res.ok) {
            const data = await res.json();
            articleData = data.article || data.data?.article;
          }
        }

        // Priority 2: Fallback to slug-based lookup (Direct API call)
        if (!articleData && slug) {
          const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/v1/site/blogs/${slug}?lang=${language || 'en'}`
          );
          if (res.ok) {
            const data = await res.json();
            articleData = data.article || data.data?.article || data.data;
          }
        }

        if (!articleData) {
          throw new Error("Article not found");
        }

        setArticle(articleData);

        // Fetch related posts from the same unified endpoint
        const relatedRes = await fetch(
          `${import.meta.env.VITE_API_URL}/api/v1/site/blogs?lang=${language || 'en'}`
        );
        if (relatedRes.ok) {
          const relatedData = await relatedRes.json();
          const allRelated = relatedData.articles || relatedData.data || [];
          const filtered = allRelated.filter(
            (a) => a.id !== (state?.blogId || articleData.id)
          );
          const shuffled = filtered.sort(() => 0.5 - Math.random());
          setRelatedPosts(shuffled.slice(0, 3));
        }
      } catch (err) {
        console.error("Error loading blog:", err);
        setError(err.message || "Failed to load article");
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [slug, state?.blogId, language, navigate]); // ← added language dependency

  const stripHtml = (html) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const formatDate = (dateString) => {
    if (!dateString) return { day: "01", month: "JAN", year: "2025" };
    const date = new Date(dateString);
    return {
      day: date.getDate().toString().padStart(2, "0"),
      month: date.toLocaleString("en-US", { month: "long" }),
      year: date.getFullYear(),
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
        <Loader className="w-12 h-12 text-green-900 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">Loading Article...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="bg-gradient-to-b from-white to-green-50 min-h-screen py-10 px-6">
        <div className="text-center py-6 lg:py-16">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Article not found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/blog")}
            className="cursor-pointer px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  const dateInfo = formatDate(article.published_at);

  return (
    <div className="bg-gradient-to-b from-white to-green-50 min-h-screen py-6 md:py-8 px-4 lg:px-6 max-w-7xl mx-auto">
      <Helmet>
        <title>{article.seo_title || article.title} | Jivan Darshan Blog</title>
        <meta
          name="description"
          content={
            article.seo_description ||
            stripHtml(article.summary_html || article.body_html).slice(0, 160)
          }
        />
        <meta property="og:title" content={article.seo_title || article.title} />
        <meta
          property="og:description"
          content={
            article.seo_description ||
            stripHtml(article.summary_html || article.body_html).slice(0, 160)
          }
        />
        <meta property="og:image" content={article.image?.src} />
        <meta property="og:type" content="article" />
        <link rel="canonical" href={window.location.origin + window.location.pathname} />
      </Helmet>

      {/* Back Button */}
      <button
        onClick={() => navigate("/blog")}
        className="cursor-pointer flex items-center gap-2 mb-8 text-green-900 hover:text-green-700 transition"
      >
        <ArrowLeft size={18} /> Back to Blogs
      </button>

      {/* Hero Section */}
     {article.image?.src && (
  <img
    src={`${API_BASE}${article.image.src.startsWith('/') ? '' : '/'}${article.image.src}`}
    alt={article.image.alt || article.title}
    className="w-full h-[400px] md:h-[500px] object-cover"
    onError={(e) => {
      e.target.src = "https://via.placeholder.com/1200x500?text=Blog+Article";
    }}
  />
)}

      {/* Blog Content */}
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-green-900 mb-3 leading-tight">
          {article.title}
        </h1>

        {/* Meta Information */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6 text-gray-700 text-sm mb-4 lg:mb-8 pb-3 lg:pb-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-green-900" />
            <span className="text-base">
              {dateInfo.day} {dateInfo.month}, {dateInfo.year}
            </span>
          </div>
        </div>

        {/* Tags */}
        {article.tags && (
          <div className="flex flex-wrap gap-2 mb-8">
            <Tag size={16} className="text-green-900" />
            {article.tags.split(",").map((tag, idx) => (
              <span
                key={idx}
                className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full"
              >
                {tag.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Article Content */}
        <div className="prose prose-base max-w-none text-gray-700 leading-relaxed mb-0 lg:mb-12">
          <div
            className="[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-3 [&_ul]:mb-6
                     [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-3
                     [&_li]:mb-2 [&_li]:text-gray-700
                     [&_strong]:font-semibold [&_strong]:text-gray-900
                     [&_h1]:text-4xl [&_h1]:font-bold [&_h1]:mb-8 [&_h1]:text-gray-900
                     [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:mb-6 [&_h2]:text-gray-800
                     [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:mb-5 [&_h3]:text-gray-800
                     [&_p]:mb-6"
            dangerouslySetInnerHTML={{ __html: article.body_html }}
          />
        </div>

        {/* Summary */}
        {article.summary_html && (
          <div className="bg-green-50 border-l-4 border-green-900 p-6 rounded-lg mb-12">
            <h3 className="text-xl font-semibold text-green-900 mb-3">Summary</h3>
            <div
              className="text-gray-700 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: article.summary_html }}
            />
          </div>
        )}
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <div className="mt-16 max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-green-900 mb-8">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedPosts.map((related) => {
              const relatedDate = formatDate(related.published_at);
              return (
                <div
                  key={related.id}
                  onClick={() => {
                    navigate(`/blog/${slugifyTitle(related.handle)}`, {
                      state: { blogId: related.id },
                    });
                    window.scrollTo(0, 0);
                  }}
                  className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition hover:shadow-xl hover:-translate-y-2"
                >
                  <div className="relative h-54 lg:h-64">
                    <img
  src={
    related.image?.src
      ? `${API_BASE}${related.image.src.startsWith('/') ? '' : '/'}${related.image.src}`
      : "https://via.placeholder.com/400x300?text=Blog+Post"
  }
  alt={related.title}
  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
  onError={(e) => {
    e.target.src = "https://via.placeholder.com/400x300?text=Blog+Post";
  }}
/>
                    <div className="w-14 h-14 absolute top-[85%] left-4 bg-green-900 text-white rounded-lg px-3 py-2 text-center shadow-md">
                      <p className="text-xl font-bold leading-none">{relatedDate.day}</p>
                      <p className="text-[14px] uppercase tracking-widest">
                        {relatedDate.month.slice(0, 3)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 lg:p-6 pt-6 flex flex-col h-full">
                    <h3 className="text-lg md:text-xl font-semibold text-green-900 mb-2 line-clamp-2">
                      {related.title}
                    </h3>
                    <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                      {stripHtml(related.summary_html || related.body_html || "")}
                    </p>

                    <div className="flex items-center justify-between text-gray-700 text-sm mt-auto">
                      <div className="flex items-center gap-2">
                        <User size={16} /> {related.author || "Admin"}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogDetail;

// import React, { useState, useEffect } from "react";
// import { Helmet } from "react-helmet-async";
// import { useParams, useNavigate, useLocation } from "react-router-dom";
// import { Heart, MessageCircle, User, ArrowLeft, Calendar, Tag, Loader } from "lucide-react";
// import { useLanguage } from "../../context/LanguageContext"; // ← import here
// import { slugifyTitle } from "../../utils/slug";

// const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '')

// const BlogDetail = () => {
//   const { language } = useLanguage(); // ← use 'language' (or 'lang' if you renamed it)
//   const { slug } = useParams();       // note: you had { slug, id } but id was not used
//   const { state } = useLocation();
//   const navigate = useNavigate();

//   const [article, setArticle] = useState(null);
//   const [relatedPosts, setRelatedPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const loadArticle = async () => {
//       setLoading(true);
//       setError(null);

//       try {
//         let articleData = null;

//         // Priority 1: Fast fetch by ID if available from state
//         if (state?.blogId) {
//           const res = await fetch(
//             `${import.meta.env.VITE_API_URL}/api/v1/site/blogs/${state.blogId}?lang=${language || 'en'}`
//           );
//           if (res.ok) {
//             const data = await res.json();
//             articleData = data.article || data.data?.article;
//           }
//         }

//         // Priority 2: Fallback to slug-based lookup
//         if (!articleData && slug) {
//           // We can try direct slug lookup if backend supports it
//           // But since your current backend uses ID or handle, we fetch list and find
//           const res = await fetch(
//             `${import.meta.env.VITE_API_URL}/api/v1/site/blogs?lang=${language || 'en'}`
//           );
//           if (res.ok) {
//             const data = await res.json();
//             const allArticles = data.articles || data.data || [];
//             const found = allArticles.find(
//               (a) => slugifyTitle(a.title).toLowerCase() === slug.toLowerCase()
//             );
//             if (found) {
//               articleData = found;
//             }
//           }
//         }

//         if (!articleData) {
//           throw new Error("Article not found");
//         }

//         setArticle(articleData);

//         // Fetch related posts from the same unified endpoint
//         const relatedRes = await fetch(
//           `${import.meta.env.VITE_API_URL}/api/v1/site/blogs?lang=${language || 'en'}`
//         );
//         if (relatedRes.ok) {
//           const relatedData = await relatedRes.json();
//           const allRelated = relatedData.articles || relatedData.data || [];
//           const filtered = allRelated.filter(
//             (a) => a.id !== (state?.blogId || articleData.id)
//           );
//           const shuffled = filtered.sort(() => 0.5 - Math.random());
//           setRelatedPosts(shuffled.slice(0, 3));
//         }
//       } catch (err) {
//         console.error("Error loading blog:", err);
//         setError(err.message || "Failed to load article");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadArticle();
//   }, [slug, state?.blogId, language, navigate]); // ← added language dependency

//   const stripHtml = (html) => {
//     const tmp = document.createElement("div");
//     tmp.innerHTML = html;
//     return tmp.textContent || tmp.innerText || "";
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return { day: "01", month: "JAN", year: "2025" };
//     const date = new Date(dateString);
//     return {
//       day: date.getDate().toString().padStart(2, "0"),
//       month: date.toLocaleString("en-US", { month: "long" }),
//       year: date.getFullYear(),
//     };
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
//         <Loader className="w-12 h-12 text-green-900 animate-spin mb-4" />
//         <p className="text-gray-600 font-medium">Loading Article...</p>
//       </div>
//     );
//   }

//   if (error || !article) {
//     return (
//       <div className="bg-gradient-to-b from-white to-green-50 min-h-screen py-10 px-6">
//         <div className="text-center py-6 lg:py-16">
//           <h2 className="text-2xl font-semibold text-gray-700 mb-4">Article not found</h2>
//           <p className="text-gray-600 mb-6">{error}</p>
//           <button
//             onClick={() => navigate("/blog")}
//             className="cursor-pointer px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
//           >
//             Back to Blogs
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const dateInfo = formatDate(article.published_at);

//   return (
//     <div className="bg-gradient-to-b from-white to-green-50 min-h-screen py-6 md:py-8 px-4 lg:px-6 max-w-7xl mx-auto">
//       <Helmet>
//         <title>{article.seo_title || article.title} | Jivan Darshan Blog</title>
//         <meta
//           name="description"
//           content={
//             article.seo_description ||
//             stripHtml(article.summary_html || article.body_html).slice(0, 160)
//           }
//         />
//         <meta property="og:title" content={article.seo_title || article.title} />
//         <meta
//           property="og:description"
//           content={
//             article.seo_description ||
//             stripHtml(article.summary_html || article.body_html).slice(0, 160)
//           }
//         />
//         <meta property="og:image" content={article.image?.src} />
//         <meta property="og:type" content="article" />
//         <link rel="canonical" href={window.location.origin + window.location.pathname} />
//       </Helmet>

//       {/* Back Button */}
//       <button
//         onClick={() => navigate("/blog")}
//         className="cursor-pointer flex items-center gap-2 mb-8 text-green-900 hover:text-green-700 transition"
//       >
//         <ArrowLeft size={18} /> Back to Blogs
//       </button>

//       {/* Hero Section */}
//      {article.image?.src && (
//   <img
//     src={`${API_BASE}${article.image.src.startsWith('/') ? '' : '/'}${article.image.src}`}
//     alt={article.image.alt || article.title}
//     className="w-full h-[400px] md:h-[500px] object-cover"
//     onError={(e) => {
//       e.target.src = "https://via.placeholder.com/1200x500?text=Blog+Article";
//     }}
//   />
// )}

//       {/* Blog Content */}
//       <div className="max-w-4xl mx-auto">
//         <h1 className="text-3xl md:text-4xl font-bold text-green-900 mb-3 leading-tight">
//           {article.title}
//         </h1>

//         {/* Meta Information */}
//         <div className="flex flex-wrap items-center gap-4 md:gap-6 text-gray-700 text-sm mb-4 lg:mb-8 pb-3 lg:pb-6 border-b border-gray-200">
//           <div className="flex items-center gap-2">
//             <Calendar size={18} className="text-green-900" />
//             <span className="text-base">
//               {dateInfo.day} {dateInfo.month}, {dateInfo.year}
//             </span>
//           </div>
//         </div>

//         {/* Tags */}
//         {article.tags && (
//           <div className="flex flex-wrap gap-2 mb-8">
//             <Tag size={16} className="text-green-900" />
//             {article.tags.split(",").map((tag, idx) => (
//               <span
//                 key={idx}
//                 className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full"
//               >
//                 {tag.trim()}
//               </span>
//             ))}
//           </div>
//         )}

//         {/* Article Content */}
//         <div className="prose prose-base max-w-none text-gray-700 leading-relaxed mb-0 lg:mb-12">
//           <div
//             className="[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-3 [&_ul]:mb-6
//                      [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-3
//                      [&_li]:mb-2 [&_li]:text-gray-700
//                      [&_strong]:font-semibold [&_strong]:text-gray-900
//                      [&_h1]:text-4xl [&_h1]:font-bold [&_h1]:mb-8 [&_h1]:text-gray-900
//                      [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:mb-6 [&_h2]:text-gray-800
//                      [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:mb-5 [&_h3]:text-gray-800
//                      [&_p]:mb-6"
//             dangerouslySetInnerHTML={{ __html: article.body_html }}
//           />
//         </div>

//         {/* Summary */}
//         {article.summary_html && article.summary_html !== article.body_html && (
//           <div className="bg-green-50 border-l-4 border-green-900 p-6 rounded-lg mb-12">
//             <h3 className="text-xl font-semibold text-green-900 mb-3">Summary</h3>
//             <div
//               className="text-gray-700"
//               dangerouslySetInnerHTML={{ __html: article.summary_html }}
//             />
//           </div>
//         )}
//       </div>

//       {/* Related Posts */}
//       {relatedPosts.length > 0 && (
//         <div className="mt-16 max-w-7xl mx-auto">
//           <h2 className="text-2xl md:text-3xl font-semibold text-green-900 mb-8">
//             Related Articles
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//             {relatedPosts.map((related) => {
//               const relatedDate = formatDate(related.published_at);
//               return (
//                 <div
//                   key={related.id}
//                   onClick={() => {
//                     navigate(`/blog/${slugifyTitle(related.handle)}`, {
//                       state: { blogId: related.id },
//                     });
//                     window.scrollTo(0, 0);
//                   }}
//                   className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transform transition hover:shadow-xl hover:-translate-y-2"
//                 >
//                   <div className="relative h-54 lg:h-64">
//                     <img
//   src={
//     related.image?.src
//       ? `${API_BASE}${related.image.src.startsWith('/') ? '' : '/'}${related.image.src}`
//       : "https://via.placeholder.com/400x300?text=Blog+Post"
//   }
//   alt={related.title}
//   className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
//   onError={(e) => {
//     e.target.src = "https://via.placeholder.com/400x300?text=Blog+Post";
//   }}
// />
//                     <div className="w-14 h-14 absolute top-[85%] left-4 bg-green-900 text-white rounded-lg px-3 py-2 text-center shadow-md">
//                       <p className="text-xl font-bold leading-none">{relatedDate.day}</p>
//                       <p className="text-[14px] uppercase tracking-widest">
//                         {relatedDate.month.slice(0, 3)}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="p-3 lg:p-6 pt-6 flex flex-col h-full">
//                     <h3 className="text-lg md:text-xl font-semibold text-green-900 mb-2 line-clamp-2">
//                       {related.title}
//                     </h3>
//                     <p className="text-gray-700 text-sm mb-4 line-clamp-3">
//                       {stripHtml(related.summary_html || related.body_html || "")}
//                     </p>

//                     <div className="flex items-center justify-between text-gray-700 text-sm mt-auto">
//                       <div className="flex items-center gap-2">
//                         <User size={16} /> {related.author || "Admin"}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default BlogDetail;