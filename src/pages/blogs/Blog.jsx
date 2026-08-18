import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Heart, MessageCircle, User, Loader, ChevronRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";
import { slugifyTitle } from "../../utils/slug";

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

const Blog = ({ isPage }) => {
  const { t, language } = useLanguage(); 
  const navigate = useNavigate();
  const location = useLocation();
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const isHomePage = location.pathname === "/";
  const postsPerPage = 9;
  const maxPostsOnHome = 3;

  useEffect(() => {
    fetchBlogs();
  }, [language]);

  const fetchBlogs = async () => {
    console.log("Fetching blogs for language:", language);
    try {
      setLoading(true);
      setError(null);

      // ─── IMPORTANT CHANGE ───
      // Use the unified endpoint instead of /shopify
      const url = `${import.meta.env.VITE_API_URL}/api/v1/site/blogs?lang=${language}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch blogs: ${response.status}`);
      }

      const data = await response.json();

      // The new endpoint returns { success: true, count: ..., articles: [...] }
      const articles = data.articles || data.data || [];

      const transformedPosts = articles.map((article) => ({
        id: article.id,
        title: article.title || "Untitled",
        handle: article.handle || "",
        desc: article.seo_description || stripHtml(
          article.summary_html || article.body_html || "",
        ).substring(0, 200),
        img: article.image?.src
          ? `${API_BASE}${article.image.src.startsWith("/") ? "" : "/"}${article.image.src}`
          : "https://via.placeholder.com/400x300?text=Blog+Image",
        date: article.published_at
          ? new Date(article.published_at).getDate().toString().padStart(2, "0")
          : "01",
        month: article.published_at
          ? new Date(article.published_at)
              .toLocaleString("en-US", { month: "short" })
              .toUpperCase()
          : "JAN",
        author: article.author || "Admin",
        likes: Math.floor(Math.random() * 50) + 10, // placeholder
        comments: Math.floor(Math.random() * 10) + 2, // placeholder
        publishedAt: article.published_at || new Date().toISOString(),
        seo_title: article.seo_title || "",
        seo_description: article.seo_description || "",
      }));

      // Filter future posts + sort latest first
      const visiblePosts = transformedPosts
        .filter((post) => new Date(post.publishedAt) <= new Date())
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

      setBlogPosts(visiblePosts);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const stripHtml = (html) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  // Select posts to show
  let displayedPosts = blogPosts;

  if (isHomePage) {
    displayedPosts = blogPosts.slice(0, maxPostsOnHome);
  } else {
    const indexOfLastPost = currentPage * postsPerPage;
    const indexOfFirstPost = indexOfLastPost - postsPerPage;
    displayedPosts = blogPosts.slice(indexOfFirstPost, indexOfLastPost);
  }

  const totalPages = Math.ceil(blogPosts.length / postsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const goToPrevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const goToNextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
        <Loader className="w-12 h-12 text-green-900 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">{t("blog.loading")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-600 mb-4">
          {t("common.error") || "Error"}: {error}
        </p>
        <button
          onClick={fetchBlogs}
          className="px-6 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
        >
          {t("blog.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-t from-white to-green-50 py-10 md:py-16 px-4 md:px-12">
      {isPage && (
        <Helmet>
          <title>
            Health & Wellness Blog - Jivan Darshan | New Diet System (NDS)
            Natural Living
          </title>
          <meta
            name="description"
            content="Read expert blogs on holistic wellness, detox diet plans, cholesterol control naturally, diabetes control through diet, mental wellness, immunity boosting diet and New Diet System (NDS) lifestyle guidance."
          />
          <link rel="canonical" href={window.location.origin + "/blog"} />
        </Helmet>
      )}

      {/* Header */}
      <div className="text-center max-w-4xl mx-auto mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
          {isHomePage ? t("home.blog.title_home") : t("blog.title")}
        </h1>
        <p className="text-gray-700 text-lg">
          {isHomePage ? t("home.blog.subtitle_home") : t("blog.subtitle")}
        </p>
      </div>

      {/* Blog Grid */}
      <div className="max-w-7xl mx-auto">
        {displayedPosts.length === 0 ? (
          <div className="text-center py-20 text-gray-600 text-xl">
            {t("blog.empty") || "No blogs available at the moment"}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              isHomePage ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3"
            } gap-8`}
          >
            {displayedPosts.map((post) => (
              <div
                key={post.id}
                onClick={() =>
                  navigate(`/blog/${slugifyTitle(post.handle)}`, {
                    state: { blogId: post.id },
                  })
                }
                className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 flex flex-col h-full"
              >
                <div className="relative h-56 md:h-64">
                  <img
                    src={post.img}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    onError={(e) =>
                      (e.target.src =
                        "https://via.placeholder.com/400x300?text=Blog+Image")
                    }
                  />
                  <div className="absolute top-4 left-4 bg-green-900 text-white rounded-lg px-3 py-2 text-center shadow-lg">
                    <p className="text-2xl font-bold">{post.date}</p>
                    <p className="text-xs uppercase tracking-wider">
                      {post.month.slice(0, 3)}
                    </p>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <h2 className="text-xl font-semibold text-green-900 mb-3 line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
                    {post.desc}...
                  </p>
                  {/* Uncomment if you want author visible */}
                  {/* <div className="flex items-center justify-between text-sm text-gray-600 mt-auto">
                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span>{post.author}</span>
                    </div>
                  </div> */}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View All on homepage */}
        {isHomePage && blogPosts.length > maxPostsOnHome && (
          <div className="text-center mt-12">
            <button
              onClick={() => navigate("/blog")}
              className="inline-flex items-center px-6 py-3 bg-green-900 text-white font-medium text-lg rounded-lg hover:bg-green-800 transition shadow-lg"
            >
              {t("home.blog.view_all")}
              {/* <ChevronRight className="ml-2 w-5 h-5" /> */}
            </button>
          </div>
        )}

        {/* Pagination – only on full /blog page */}
        {!isHomePage && totalPages > 1 && (
          <div className="flex justify-center items-center mt-12 gap-2 flex-wrap">
            <button
              onClick={goToPrevPage}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg border transition ${
                currentPage === 1
                  ? "bg-gray-50 text-gray-500 cursor-not-allowed"
                  : "bg-white text-green-900 border-green-900 hover:bg-green-900 hover:text-white"
              }`}
            >
              {t("blog.prev")}
            </button>

            {getPageNumbers().map((number) => (
              <button
                key={number}
                onClick={() => paginate(number)}
                className={`px-4 py-2 rounded-lg transition ${
                  currentPage === number
                    ? "bg-green-900 text-white"
                    : "bg-white text-green-900 border border-green-900 hover:bg-green-900 hover:text-white"
                }`}
              >
                {number}
              </button>
            ))}

            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg border transition ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-white text-green-900 border-green-900 hover:bg-green-900 hover:text-white"
              }`}
            >
              {t("blog.next")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;


// import React, { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { Heart, MessageCircle, User, Loader, ChevronRight } from "lucide-react";
// import { useLanguage } from "../../context/LanguageContext";
// import { Helmet } from "react-helmet-async";
// import { slugifyTitle } from "../../utils/slug";

// const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, "");

// const Blog = ({ isPage }) => {
//   const { t, language } = useLanguage(); 
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [blogPosts, setBlogPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);

//   const isHomePage = location.pathname === "/";
//   const postsPerPage = 9;
//   const maxPostsOnHome = 3;

//   useEffect(() => {
//     fetchBlogs();
//   }, [language]);

//   const fetchBlogs = async () => {
//     console.log("Fetching blogs for language:", language);
//     try {
//       setLoading(true);
//       setError(null);

//       // ─── IMPORTANT CHANGE ───
//       // Use the unified endpoint instead of /shopify
//       const url = `${import.meta.env.VITE_API_URL}/api/v1/site/blogs?lang=${language}`;

//       const response = await fetch(url);

//       if (!response.ok) {
//         throw new Error(`Failed to fetch blogs: ${response.status}`);
//       }

//       const data = await response.json();

//       // The new endpoint returns { success: true, count: ..., articles: [...] }
//       const articles = data.articles || data.data || [];

//       const transformedPosts = articles.map((article) => ({
//         id: article.id,
//         title: article.title || "Untitled",
//         handle: article.handle || "",
//         desc: stripHtml(
//           article.summary_html || article.body_html || "",
//         ).substring(0, 200),
//         img: article.image?.src
//           ? `${API_BASE}${article.image.src.startsWith("/") ? "" : "/"}${article.image.src}`
//           : "https://via.placeholder.com/400x300?text=Blog+Image",
//         date: article.published_at
//           ? new Date(article.published_at).getDate().toString().padStart(2, "0")
//           : "01",
//         month: article.published_at
//           ? new Date(article.published_at)
//               .toLocaleString("en-US", { month: "short" })
//               .toUpperCase()
//           : "JAN",
//         author: article.author || "Admin",
//         likes: Math.floor(Math.random() * 50) + 10, // placeholder
//         comments: Math.floor(Math.random() * 10) + 2, // placeholder
//         publishedAt: article.published_at || new Date().toISOString(),
//       }));

//       // Filter future posts + sort latest first
//       const visiblePosts = transformedPosts
//         .filter((post) => new Date(post.publishedAt) <= new Date())
//         .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

//       setBlogPosts(visiblePosts);
//     } catch (err) {
//       console.error("Error fetching blogs:", err);
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const stripHtml = (html) => {
//     const tmp = document.createElement("div");
//     tmp.innerHTML = html;
//     return tmp.textContent || tmp.innerText || "";
//   };

//   // Select posts to show
//   let displayedPosts = blogPosts;

//   if (isHomePage) {
//     displayedPosts = blogPosts.slice(0, maxPostsOnHome);
//   } else {
//     const indexOfLastPost = currentPage * postsPerPage;
//     const indexOfFirstPost = indexOfLastPost - postsPerPage;
//     displayedPosts = blogPosts.slice(indexOfFirstPost, indexOfLastPost);
//   }

//   const totalPages = Math.ceil(blogPosts.length / postsPerPage);

//   const paginate = (pageNumber) => setCurrentPage(pageNumber);
//   const goToPrevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
//   const goToNextPage = () =>
//     currentPage < totalPages && setCurrentPage(currentPage + 1);

//   const getPageNumbers = () => {
//     const pages = [];
//     const maxVisible = 5;
//     let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
//     let end = Math.min(totalPages, start + maxVisible - 1);
//     if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
//     for (let i = start; i <= end; i++) pages.push(i);
//     return pages;
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50">
//         <Loader className="w-12 h-12 text-green-900 animate-spin mb-4" />
//         <p className="text-gray-600 font-medium">{t("blog.loading")}</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="text-center py-16">
//         <p className="text-red-600 mb-4">
//           {t("common.error") || "Error"}: {error}
//         </p>
//         <button
//           onClick={fetchBlogs}
//           className="px-6 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
//         >
//           {t("blog.retry")}
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-gradient-to-t from-white to-green-50 py-10 md:py-16 px-4 md:px-12">
//       {isPage && (
//         <Helmet>
//           <title>
//             Health & Wellness Blog - Jivan Darshan | New Diet System (NDS)
//             Natural Living
//           </title>
//           <meta
//             name="description"
//             content="Read expert blogs on holistic wellness, detox diet plans, cholesterol control naturally, diabetes control through diet, mental wellness, immunity boosting diet and New Diet System (NDS) lifestyle guidance."
//           />
//           <link rel="canonical" href={window.location.origin + "/blog"} />
//         </Helmet>
//       )}

//       {/* Header */}
//       <div className="text-center max-w-4xl mx-auto mb-12">
//         <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
//           {isHomePage ? t("home.blog.title_home") : t("blog.title")}
//         </h1>
//         <p className="text-gray-700 text-lg">
//           {isHomePage ? t("home.blog.subtitle_home") : t("blog.subtitle")}
//         </p>
//       </div>

//       {/* Blog Grid */}
//       <div className="max-w-7xl mx-auto">
//         {displayedPosts.length === 0 ? (
//           <div className="text-center py-20 text-gray-600 text-xl">
//             {t("blog.empty") || "No blogs available at the moment"}
//           </div>
//         ) : (
//           <div
//             className={`grid grid-cols-1 ${
//               isHomePage ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3"
//             } gap-8`}
//           >
//             {displayedPosts.map((post) => (
//               <div
//                 key={post.id}
//                 onClick={() =>
//                   navigate(`/blog/${slugifyTitle(post.handle)}`, {
//                     state: { blogId: post.id },
//                   })
//                 }
//                 className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 flex flex-col h-full"
//               >
//                 <div className="relative h-56 md:h-64">
//                   <img
//                     src={post.img}
//                     alt={post.title}
//                     className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
//                     onError={(e) =>
//                       (e.target.src =
//                         "https://via.placeholder.com/400x300?text=Blog+Image")
//                     }
//                   />
//                   <div className="absolute top-4 left-4 bg-green-900 text-white rounded-lg px-3 py-2 text-center shadow-lg">
//                     <p className="text-2xl font-bold">{post.date}</p>
//                     <p className="text-xs uppercase tracking-wider">
//                       {post.month.slice(0, 3)}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="p-6 flex flex-col flex-1">
//                   <h2 className="text-xl font-semibold text-green-900 mb-3 line-clamp-2">
//                     {post.title}
//                   </h2>
//                   <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
//                     {post.desc}...
//                   </p>
//                   {/* Uncomment if you want author visible */}
//                   {/* <div className="flex items-center justify-between text-sm text-gray-600 mt-auto">
//                     <div className="flex items-center gap-2">
//                       <User size={16} />
//                       <span>{post.author}</span>
//                     </div>
//                   </div> */}
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {/* View All on homepage */}
//         {isHomePage && blogPosts.length > maxPostsOnHome && (
//           <div className="text-center mt-12">
//             <button
//               onClick={() => navigate("/blog")}
//               className="inline-flex items-center px-6 py-3 bg-green-900 text-white font-medium text-lg rounded-lg hover:bg-green-800 transition shadow-lg"
//             >
//               {t("home.blog.view_all")}
//               {/* <ChevronRight className="ml-2 w-5 h-5" /> */}
//             </button>
//           </div>
//         )}

//         {/* Pagination – only on full /blog page */}
//         {!isHomePage && totalPages > 1 && (
//           <div className="flex justify-center items-center mt-12 gap-2 flex-wrap">
//             <button
//               onClick={goToPrevPage}
//               disabled={currentPage === 1}
//               className={`px-4 py-2 rounded-lg border transition ${
//                 currentPage === 1
//                   ? "bg-gray-50 text-gray-500 cursor-not-allowed"
//                   : "bg-white text-green-900 border-green-900 hover:bg-green-900 hover:text-white"
//               }`}
//             >
//               {t("blog.prev")}
//             </button>

//             {getPageNumbers().map((number) => (
//               <button
//                 key={number}
//                 onClick={() => paginate(number)}
//                 className={`px-4 py-2 rounded-lg transition ${
//                   currentPage === number
//                     ? "bg-green-900 text-white"
//                     : "bg-white text-green-900 border border-green-900 hover:bg-green-900 hover:text-white"
//                 }`}
//               >
//                 {number}
//               </button>
//             ))}

//             <button
//               onClick={goToNextPage}
//               disabled={currentPage === totalPages}
//               className={`px-4 py-2 rounded-lg border transition ${
//                 currentPage === totalPages
//                   ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                   : "bg-white text-green-900 border-green-900 hover:bg-green-900 hover:text-white"
//               }`}
//             >
//               {t("blog.next")}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Blog;
