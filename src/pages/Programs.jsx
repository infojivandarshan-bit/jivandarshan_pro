// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { Calendar, Users, DollarSign, ArrowRight, Sparkles } from 'lucide-react';
// import programApi from '../services/programApi';

// const Programs = () => {
//     const [programs, setPrograms] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);

//     useEffect(() => {
//         fetchPrograms();
//     }, []);

//     const fetchPrograms = async () => {
//         try {
//             setLoading(true);
//             const response = await programApi.getActivePrograms();
//             // Filter only active programs for public view
//             const activePrograms = response.data.filter(p => p.isActive);
//             setPrograms(activePrograms);
//         } catch (err) {
//             console.error('Error fetching programs:', err);
//             setError('Failed to load programs');
//         } finally {
//             setLoading(false);
//         }
//     };

//     const getPriceDisplay = (pricingOptions) => {
//         if (!pricingOptions || pricingOptions.length === 0) return <span className="text-sm font-bold text-gray-900">Contact for pricing</span>;

//         let minPriceObj = null;

//         pricingOptions.forEach(opt => {
//             if (opt.isActive) {
//                 opt.prices?.forEach(p => {
//                     const currentPrice = p.discountedAmount || p.amount;
//                     if (!minPriceObj || currentPrice < minPriceObj.current) {
//                         minPriceObj = {
//                             current: currentPrice,
//                             original: p.amount,
//                             hasDiscount: p.discountedAmount && p.discountedAmount < p.amount
//                         };
//                     }
//                 });
//             }
//         });

//         if (!minPriceObj) return <span className="text-sm font-bold text-gray-900">Contact for pricing</span>;

//         return (
//             <div className="flex flex-col items-start">
//                 {minPriceObj.hasDiscount && (
//                     <span className="text-xs text-gray-400 line-through decoration-red-500 decoration-2">
//                         ₹{minPriceObj.original.toLocaleString('en-IN')}
//                     </span>
//                 )}
//                 <span className="text-sm font-bold text-gray-900">
//                     ₹{minPriceObj.current.toLocaleString('en-IN')}
//                     {/* Add '+' if there are multiple prices? Simple is better for now */}
//                 </span>
//             </div>
//         );
//     };

//     const getDurationRange = (pricingOptions) => {
//         const durations = new Set();
//         pricingOptions?.forEach(opt => {
//             if (opt.isActive) {
//                 opt.prices?.forEach(p => durations.add(p.durationDays));
//             }
//         });

//         const sortedDurations = Array.from(durations).sort((a, b) => a - b);
//         if (sortedDurations.length === 0) return 'Flexible';
//         if (sortedDurations.length === 1) return `${sortedDurations[0]} days`;
//         return `${sortedDurations[0]}-${sortedDurations[sortedDurations.length - 1]} days`;
//     };

//     if (loading) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 via-white to-purple-50">
//                 <div className="text-center">
//                     <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//                     <p className="text-gray-600 font-semibold">Loading programs...</p>
//                 </div>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 via-white to-purple-50">
//                 <div className="text-center">
//                     <p className="text-red-600 font-semibold text-lg">{error}</p>
//                     <button
//                         onClick={fetchPrograms}
//                         className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all"
//                     >
//                         Try Again
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
//             {/* Header */}
//             <div className="max-w-7xl mx-auto mb-12">
//                 <div className="text-center">
//                     <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 rounded-full mb-6">
//                         <Sparkles className="text-indigo-600" size={20} />
//                         <span className="text-indigo-600 font-bold text-sm">Wellness Programs</span>
//                     </div>
//                     <h1 className="text-5xl font-bold text-gray-900 mb-4">
//                         Our Programs
//                     </h1>
//                     <p className="text-xl text-gray-600 max-w-2xl mx-auto">
//                         Discover transformative wellness programs designed to help you achieve optimal health and vitality
//                     </p>
//                 </div>
//             </div>

//             {/* Programs Grid */}
//             <div className="max-w-7xl mx-auto">
//                 {programs.length === 0 ? (
//                     <div className="text-center py-20">
//                         <p className="text-gray-500 text-lg">No programs available at the moment.</p>
//                     </div>
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//                         {programs.map((program) => (
//                             <Link
//                                 key={program._id}
//                                 to={`/programs/${program._id}`}
//                                 className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
//                             >
//                                 {/* Thumbnail */}
//                                 <div className="relative h-56 overflow-hidden bg-linear-to-br from-indigo-100 to-purple-100">
//                                     {program.thumbnail ? (
//                                         <img
//                                             src={`${import.meta.env.VITE_API_URL}${program.thumbnail}`}
//                                             alt={program.name}
//                                             className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
//                                             onError={(e) => {
//                                                 e.target.src = 'https://via.placeholder.com/400x300/6366f1/ffffff?text=' + encodeURIComponent(program.name);
//                                             }}
//                                         />
//                                     ) : (
//                                         <div className="w-full h-full flex items-center justify-center">
//                                             <Sparkles className="text-indigo-300" size={64} />
//                                         </div>
//                                     )}
//                                     <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full">
//                                         <span className="text-xs font-bold text-indigo-600 uppercase">{program.code}</span>
//                                     </div>
//                                 </div>

//                                 {/* Content */}
//                                 <div className="p-6">
//                                     <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
//                                         {program.name}
//                                     </h3>
//                                     <p className="text-gray-600 text-sm mb-6 line-clamp-2">
//                                         {program.description}
//                                     </p>

//                                     {/* Info Grid */}
//                                     <div className="space-y-3 mb-6">
//                                         <div className="flex items-center gap-3">
//                                             <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
//                                                 <DollarSign className="text-green-600" size={20} />
//                                             </div>
//                                             <div>
//                                                 <p className="text-xs text-gray-500 font-semibold">Price Range</p>
//                                                 {getPriceDisplay(program.pricingOptions)}
//                                             </div>
//                                         </div>

//                                         <div className="flex items-center gap-3">
//                                             <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
//                                                 <Calendar className="text-blue-600" size={20} />
//                                             </div>
//                                             <div>
//                                                 <p className="text-xs text-gray-500 font-semibold">Duration</p>
//                                                 <p className="text-sm font-bold text-gray-900">{getDurationRange(program.pricingOptions)}</p>
//                                             </div>
//                                         </div>

//                                         <div className="flex items-center gap-3">
//                                             <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
//                                                 <Users className="text-purple-600" size={20} />
//                                             </div>
//                                             <div>
//                                                 <p className="text-xs text-gray-500 font-semibold">Options</p>
//                                                 <p className="text-sm font-bold text-gray-900">
//                                                     {program.pricingOptions?.filter(opt => opt.isActive).length || 0} available
//                                                 </p>
//                                             </div>
//                                         </div>
//                                     </div>

//                                     {/* CTA Button */}
//                                     <div className="flex items-center justify-between pt-4 border-t border-gray-100">
//                                         <span className="text-indigo-600 font-bold text-sm group-hover:text-indigo-700">
//                                             View Details
//                                         </span>
//                                         <ArrowRight className="text-indigo-600 group-hover:translate-x-2 transition-transform" size={20} />
//                                     </div>
//                                 </div>
//                             </Link>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default Programs;














import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Search, Loader, AlertCircle, Sparkles } from 'lucide-react';
import programApi from '../services/programApi';
import { useLanguage } from "../context/LanguageContext";
import { useCart } from "../context/CartContext";
import { ShoppingCart, CheckCircle2 } from "lucide-react";
const API_URL = import.meta.env.VITE_API_URL;
import { Helmet } from "react-helmet-async";
import { slugifyCode } from '../utils/slug';


const Programs = () => {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart } = useCart();
  const [programs, setPrograms] = useState([]);
  const [filteredPrograms, setFilteredPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const { t , language} = useLanguage();
  // Filters
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');

  // Derived from data
  const [categories, setCategories] = useState([]);
  

  useEffect(() => {
    fetchPrograms();
  }, [language]);

  const hasPrice = (program) => {
  if (!program.pricingOptions) return false;

  for (const opt of program.pricingOptions) {
    if (opt.isActive !== false && opt.prices?.length) {
      for (const p of opt.prices) {
        if (p.amount || p.discountedAmount) {
          return true;
        }
      }
    }
  }
  return false;
};

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const response = await programApi.getActivePrograms(language);
      const programList = response.data || [];
      

      // Filter only active programs (extra safety)
      const activePrograms = programList.filter((p) => p.isActive !== false);

      // Sort - newest first (if you have createdAt or startDate)
      const sorted = activePrograms.sort((a, b) => {
     const aHasPrice = hasPrice(a);
     const bHasPrice = hasPrice(b);

      // Programs with price first
      if (aHasPrice && !bHasPrice) return -1;
       if (!aHasPrice && bHasPrice) return 1;

     // If both same type → newest first
       return new Date(b.createdAt || b.updatedAt || 0) - new Date(a.createdAt || a.updatedAt || 0);
     });

      setPrograms(sorted);

      // Extract unique categories
      const uniqueCatMap = new Map();
      sorted.forEach((program) => {
        // You may need to adjust according to your actual category field
        const cat = program.category || program.programCategory;
        if (cat?._id && cat?.name && !uniqueCatMap.has(cat._id)) {
          uniqueCatMap.set(cat._id, cat);
        }
      });

      setCategories(Array.from(uniqueCatMap.values()));

      setFilteredPrograms(sorted);
    } catch (err) {
      console.error('Error fetching programs:', err);
      setError('Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  // Combined filtering
  useEffect(() => {
    let result = [...programs];

    // Category filter
    if (selectedCategoryId !== 'all') {
      result = result.filter((program) => {
        const cat = program.category || program.programCategory;
        return cat?._id === selectedCategoryId;
      });
    }

    // Search (title, description, category name)
    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term) ||
          (p.category?.name || p.programCategory?.name)?.toLowerCase().includes(term)
      );
    }

    setFilteredPrograms(result);
   
  }, [programs, selectedCategoryId, search]);


  const getPriceDisplay = (pricingOptions) => {
    if (!pricingOptions || pricingOptions.length === 0) {
      return <span className="font-medium  text-green-900">  {t('common.As_per_consultation') || ' As per consultation'}</span>;
    }

    let minPrice = Infinity;
    let originalPrice = null;
    let savedAmount = 0;

    pricingOptions.forEach((opt) => {
      if (opt.isActive !== false) {
        opt.prices?.forEach((p) => {
          if (!p.amount) return;

          const current = p.discountedAmount ?? p.amount;

          if (current < minPrice) {
            minPrice = current;
            originalPrice = p.amount;
            savedAmount =
              p.discountedAmount && p.discountedAmount < p.amount
                ? p.amount - p.discountedAmount
                : 0;
          }
        });
      }
    });

    if (minPrice === Infinity) {
      return <span className="font-bold text-green-900">{t('common.As_per_consultation') || ' As per consultation'}</span>;
    }

    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-green-900">
            ₹{minPrice.toLocaleString("en-IN")}
          </span>

          {savedAmount > 0 && (
            <span className="text-sm text-gray-400 line-through">
              ₹{originalPrice.toLocaleString("en-IN")}
            </span>
          )}
          {savedAmount > 0 && (
            <span className="inline-block mt-1 text-xs px-2 py-1 text-green-900 bg-green-50 rounded">
              {t("home.products.save", "Save")} ₹{savedAmount.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>
    );
  };

  const getDurationRange = (pricingOptions) => {
    const durations = new Set();
    pricingOptions?.forEach((opt) => {
      if (opt.isActive !== false) {
        opt.prices?.forEach((p) => {
          if (p.durationDays) durations.add(p.durationDays);
        });
      }
    });

    const sorted = Array.from(durations).sort((a, b) => a - b);
    if (sorted.length === 0) return 'Flexible';
    if (sorted.length === 1) return `${sorted[0]} days`;
    return `${sorted[0]}–${sorted[sorted.length - 1]} days`;
  };

  const toggleCart = (program) => {
    console.log("program data is",program)
    const isInCart = cart.find((item) => item.id === program._id);

    if (isInCart) {
      removeFromCart(program._id);
    } else {
      const pricing = program.pricingOptions?.[0]?.prices?.[0] || {};
      addToCart({
        id: program._id,
        title: program.name,
        price: Number(pricing.discountedAmount ?? pricing.amount ?? 0),
        image: program.thumbnail ? `${API_URL}${program.thumbnail}` : null,
        type: "program",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader className="w-12 h-12 text-green-700 animate-spin" />

      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Helmet>
    <title>Course Program - Jivan Darshan | New Diet System (NDS) - Holistic Health & Wellness Courses</title>
   <meta 
    name="description" 
    content="Join Jivan Darshan Course Programs based on the New Diet System (NDS) by B.V. Chauhan. Learn plant based diet, detox diet plan, fasting and detox, stress management workshops, mental wellness, immunity booster program and holistic wellness for chronic disease reversal." 
    data-rh="true" 
     />
   <link rel="canonical" href={window.location.origin + "/courses"} />
    </Helmet>

        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-xl font-semibold mb-2">Error loading programs</p>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchPrograms}
            className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-4 lg:mb-6">
          <h1 className="text-3xl md:text-5xl font-bold text-green-900 mb-3">
            {t("home.workshops.title", "Our Courses")}
          </h1>
          <p className="text-gray-600 text-base lg:text-lg max-w-3xl mx-auto">
            {t("home.workshops.discription", "Discover transformative wellness courses designed to help you achieve optimal health and vitality.")}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-4 lg:mb-6 sticky top-0 z-10 bg-gray-50 pb-4 pt-2">
          {/* Search */}
          <div className="w-4/4 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={t("home.search_placeholder", "Search courses...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-100 shadow-sm focus:ring-2 focus:ring-green-900/10 focus:outline-none bg-white"
            />
          </div>
        </div>

        {/* courses Grid */}
        {filteredPrograms.length === 0 ? (
          <div className="text-center py-12 lg:py-20 text-gray-600 text-lg">
            No programs match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredPrograms.map((program) => (
              <div
                key={program._id}
                className="bg-white rounded-lg overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-500 group flex flex-col cursor-pointer"
                onClick={() => {
      const slug = slugifyCode(program.code);   
      navigate(`/programs/${slug}`);
    }}
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  {program.thumbnail ? (
                    <img
                      src={`${API_URL}${program.thumbnail}`}
                      alt={program.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) =>
                        (e.target.src = `https://via.placeholder.com/600x400/065f46/ffffff?text=${encodeURIComponent(program.name)}`)
                      }
                    />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-green-50 to-green-100 flex items-center justify-center">
                      <Sparkles className="text-green-300" size={64} />
                    </div>
                  )}

                  {/* Category badge */}
                  {(program.category?.name || program.programCategory?.name) && (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-green-900">
                      {program.category?.name || program.programCategory?.name}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 lg:p-6 flex-1 flex flex-col">
                  <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-4 group-hover:text-green-900 transition-colors line-clamp-2">
                    {program.name}
                  </h3>

                  <p className="text-gray-600 mb-6 line-clamp-3 grow">
                    {program.description || program.shortDescription || 'Transform your health with this carefully designed program.'}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mb-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-green-700" />
                      <span>{getDurationRange(program.pricingOptions)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-green-700" />
                      <span>Customizable</span>
                    </div>
                  </div>

                  <div className="mt-auto py-4 gap-4 border-t border-gray-100 flex items-center justify-between">
                    <div className="font-bold text-xl lg:text-2xl text-green-900 whitespace-nowrap">
                      {getPriceDisplay(program.pricingOptions)}
                    </div>
                  </div>
                  {/* <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/programs/${program._id}`);
                    }}
                    className="px-5 py-2.5 rounded-lg font-bold text-sm bg-green-900 text-white hover:bg-green-800 transition-all shadow-sm whitespace-nowrap"
                  >
                    {t("home.books.view_details", "View Details")}
                  </button> */}

                  <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                    {/* Add to Cart */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCart(program);
                      }}
                      disabled={cart.find((i) => i.id === program._id)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition
                        ${cart.find((i) => i.id === program._id)
                          ? "bg-green-100 text-green-900 cursor-default"
                          : "bg-green-50 text-green-900 hover:bg-green-100"
                        }`}
                    >
                      {cart.find((i) => i.id === program._id) ? (
                        <>
                          <CheckCircle2 size={16} /> {t("home.workshops.added", "Added")}
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={16} /> {t("home.workshops.add_to_cart", "Add to Cart")}
                        </>
                      )}
                    </button>

                    {/* View Details */}
                    <button
                      onClick={(e) => {
        e.stopPropagation();
        const slug = slugifyCode(program.code);   
        navigate(`/programs/${slug}`);
      }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold text-sm bg-green-900 text-white hover:bg-green-800 transition-all shadow-sm whitespace-nowrap"
                    >
                      {t("home.books.view_details", "View Details")}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Programs;    