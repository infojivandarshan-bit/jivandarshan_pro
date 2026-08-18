import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Loader,
  Eye,
  Star,
  Search,
  CheckCircle2,
  ShoppingCart,
  X,
  Heart,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import QuickViewModal from "../../components/product/QuickViewModal";
import { Helmet } from "react-helmet-async";
import AuthModal from "../../components/common/AuthModal";
import { slugifyTitle } from "../../utils/slug";

// Helpers
const getProductTitle = (product, lang = "en") => {
  return product.titles?.[lang] || product.titles?.en || product.title || "";
};

const getProductDescription = (product, lang = "en") => {
  const raw =
    product.descriptions?.[lang] ||
    product.descriptions?.en ||
    product.body_html ||
    "";
  return raw.replace(/<[^>]+>/g, "").trim() || "No description available";
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";
  const typeQuery = searchParams.get("type") || ""; // "books" or empty
  const formatQuery = searchParams.get("format") || "";

  const [bookFormat, setBookFormat] = useState(
    typeQuery === "books" && formatQuery === "ebook" ? "ebook" : "physical"
  ); // "physical" or "ebook"
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const { language, t } = useLanguage();
  const { cart, addToCart, removeFromCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showOffer, setShowOffer] = useState(false);  

  const currentListQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (typeQuery) params.set("type", typeQuery);
    if (typeQuery === "books" && bookFormat) params.set("format", bookFormat);
    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  }, [searchQuery, typeQuery, bookFormat]);

 useEffect(() => {
   if (typeQuery === "books") {
    setShowOffer(true);
  } else {
    setShowOffer(false);
  }
}, [typeQuery]);

  useEffect(() => {
    if (typeQuery !== "books") {
      if (bookFormat !== "physical") {
        setBookFormat("physical");
      }
      return;
    }

    const nextFormat = formatQuery === "ebook" ? "ebook" : "physical";
    if (bookFormat !== nextFormat) {
      setBookFormat(nextFormat);
    }
  }, [typeQuery, formatQuery, bookFormat]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      try {
        if (typeQuery === "books" && bookFormat === "ebook") {
          // Fetch E-Books
          const url = new URL(`${import.meta.env.VITE_API_URL}/api/v1/site/ebooks`);
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);
          
          const data = await res.json();
          let ebooksArray = data.data || [];
          
          // Filter by search query if present
          if (searchQuery) {
            ebooksArray = ebooksArray.filter(eb => 
              eb.title?.en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              eb.title?.hi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              eb.title?.gu?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              eb.author?.toLowerCase().includes(searchQuery.toLowerCase())
            );
          }

          // Normalize E-Books to look like Products
          const normalized = ebooksArray.map(eb => ({
            id: eb._id,
            slug: eb.slug || eb._id,
            handle: eb.slug || eb._id,
            title: eb.title?.[language] || eb.title?.en || "E-Book",
            titles: eb.title,
            descriptions: eb.description,
            price: eb.price,
            variants: [{ price: eb.price, compare_at_price: eb.price }],
            images: [{ src: eb.pdfLibraryId?.thumbnailUrl ? `${import.meta.env.VITE_API_URL}${eb.pdfLibraryId.thumbnailUrl}` : (eb.pdfLibraryId?.thumbnail ? `${import.meta.env.VITE_API_URL}/${eb.pdfLibraryId.thumbnail.replace(/^\/+/, '')}` : "/placeholder.jpg") }],
            product_type: "ebook",
            author: eb.author,
            duration: eb.duration,
          }));
          
          setProducts(normalized);
        } else {
          // Fetch Physical Products
          const url = new URL(`${import.meta.env.VITE_API_URL}/api/v1/site/products`);
          if (searchQuery) url.searchParams.append("q", searchQuery);
          url.searchParams.append("lang", language);

          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);

          const data = await res.json();
          let productsArray = data.products || data.data || data || [];

          // Filter based on typeQuery
          const filtered = productsArray.filter((p) => {
            const pType = (p.product_type || "").trim().toLowerCase();

            if (typeQuery === "books") {
              return pType.includes("book");
            }
            return !pType.includes("book");
          });

          setProducts(filtered);
        }
      } catch (err) {
        console.error("Products fetch error:", err);
        setError(t("products.error_fetch") || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery, typeQuery, language, bookFormat]);

  const isInCart = (productId) => cart.some((item) => item.id === productId);

  const toggleCart = (product) => {
    if (product.product_type === "ebook") {
      return;
    }

    if (isInCart(product.id)) {
      removeFromCart(product.id);
    } else {
      const variant = product.variants?.[0] || {};
      addToCart({
        id: product.id,
        title: getProductTitle(product, language),
        price: Number(variant.price || product.price || 0),
        image: product.images?.[0]?.src || "/placeholder.jpg",
        type: product.product_type === "ebook" ? "ebook" : "product",
      });
    }
  };

  const hasDiscount = (variant) => {
    if (!variant) return false;
    const compare = parseFloat(variant.compare_at_price || 0);
    const price = parseFloat(variant.price || 0);
    return compare > price && compare > 0;
  };

  const getDiscountPercentage = (variant) => {
    if (!hasDiscount(variant)) return 0;
    const original = parseFloat(variant.compare_at_price);
    const current = parseFloat(variant.price);
    return Math.round(((original - current) / original) * 100);
  };

  const handleQuickView = (e, product) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const handleToggleWishlist = async (e, productId) => {
    e.stopPropagation();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleWishlist(productId);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader className="w-10 h-10 text-green-700 animate-spin mb-4" />
        <p className="text-gray-600">{t("common.loading") || "Loading products..."}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
          >
            {t("common.try_again") || "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {searchQuery
            ? `${t("products.search_results_for") || "Search results for"} "${searchQuery}"`
            : typeQuery === "books"
            ? t("products.books_title") || "Books – Jivan Darshan"
            : t("products.page_title") || "Natural Health Products – Jivan Darshan"}
        </title>
        <meta
          name="description"
          content={
            typeQuery === "books"
              ? t("products.books_meta") ||
                "Explore our collection of wellness and naturopathy books."
              : t("products.meta_description") ||
                "Discover natural wellness products, books, and tools for a healthy lifestyle."
          }
        />
      </Helmet>
<AnimatePresence>
  {typeQuery === "books" && showOffer && (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: [0.9, 1, 0.9],
        scale: [0.80, 1.05, 0.80],
      }}
      transition={{
        duration: 2.2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="bg-green-700 mt-10 w-5xl mx-auto rounded-lg shadow-lg overflow-hidden"
    >
      <div className="text-center py-2 text-sm font-medium text-green-100">
        📚 Special Offer: Get our eBook for just ₹9!

        <span
          onClick={() => navigate("/nds-live-workshop")}
          
          className="ml-2 underline cursor-pointer font-semibold hover:text-yellow-200 transition"
        >
          Buy Now
        </span>
      </div>
    </motion.div>
  )}
</AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Book Format Toggle (Only visible for books) */}
        {typeQuery === "books" && (
          <div className="flex justify-center mb-10">
            <div className="bg-gray-100 p-1 rounded-xl inline-flex shadow-sm">
              <button
                onClick={() =>
                  setSearchParams((prev) => {
                    const params = new URLSearchParams(prev);
                    params.set("type", "books");
                    params.set("format", "physical");
                    return params;
                  })
                }
                className={`px-8 py-2.5 text-sm font-medium rounded-lg transition-all ${
                  bookFormat === "physical"
                    ? "bg-white text-green-800 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Physical Books
              </button>
              <button
                onClick={() =>
                  setSearchParams((prev) => {
                    const params = new URLSearchParams(prev);
                    params.set("type", "books");
                    params.set("format", "ebook");
                    return params;
                  })
                }
                className={`px-8 py-2.5 text-sm font-medium rounded-lg transition-all ${
                  bookFormat === "ebook"
                    ? "bg-white text-green-800 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                E-Books (Digital)
              </button>
            </div>
          </div>
        )}

        {/* Header / Search bar */}
        {searchQuery && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 text-gray-700">
              <Search className="text-green-700" size={20} />
              <span>
                {t("products.showing_results_for") || "Showing results for"}{" "}
                <strong className="text-green-800">"{searchQuery}"</strong>
              </span>
            </div>
            <button
              onClick={() => setSearchParams({})}
              className="flex items-center gap-1.5 text-red-600 hover:text-red-700 font-medium"
            >
              <X size={16} />
              {t("common.clear") || "Clear search"}
            </button>
          </div>
        )}

        {products.length === 0 ? (
          <div className="py-20 text-center">
            <ShoppingBag size={64} strokeWidth={1} className="mx-auto text-gray-300 mb-6" />
            <h2 className="text-2xl font-medium text-gray-700 mb-3">
              {typeQuery === "books"
                ? t("products.no_books_found") || "No books found"
                : t("products.no_products_found") || "No products found"}
            </h2>
            <p className="text-gray-500 mb-6">
              {searchQuery
                ? t("products.try_different_search") || "Try a different search term"
                : t("products.check_back_later") || "Please check back later"}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchParams({})}
                className="px-6 py-2.5 bg-green-700 text-white rounded-lg hover:bg-green-800"
              >
                {t("products.see_all") || "See all products"}
              </button>
            )}
            
            
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {products.map((product) => {
              const title = getProductTitle(product, language);
              const desc = getProductDescription(product, language);
              const variant = product.variants?.[0] || {};
              const imageSrc = product.images?.[0]?.src || "/placeholder.jpg";
              const slug = product.handle || slugifyTitle(title);
              const averageRating = Number(product.reviewStats?.averageRating ?? 0);
              const reviewCount = Number(product.reviewStats?.count ?? product.reviews?.length ?? 0);
              const isEbook = product.product_type === "ebook";

              return (
                <div
                  key={product.id}
                  onClick={() => {
                    if (isEbook) {
                      navigate(`/ebooks/${slug}`, {
                        state: { returnTo: currentListQuery },
                      });
                    } else {
                      navigate(`/products/${slug}`, {
                        state: { productId: product.id, returnTo: currentListQuery },
                      });
                    }
                  }}
                  className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-50 overflow-hidden">
                    <img
                      src={imageSrc}
                      alt={title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product.id)}
                      className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                        isInWishlist(product.id)
                          ? "bg-red-50 text-red-600"
                          : "bg-white/90 text-gray-700 hover:bg-green-700 hover:text-white"
                      }`}
                      aria-label="Toggle wishlist"
                    >
                      <Heart
                        size={18}
                        fill={isInWishlist(product.id) ? "currentColor" : "none"}
                        strokeWidth={2}
                      />
                    </button>

                    {hasDiscount(variant) && (
                      <div className="absolute top-3 right-3 bg-green-700 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                        {getDiscountPercentage(variant)}% OFF
                      </div>
                    )}

                    {!isEbook && (
                      <button
                        onClick={(e) => handleQuickView(e, product)}
                        className="absolute bottom-3 right-3 bg-white/90 p-2.5 rounded-full shadow-lg hover:bg-green-700 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Eye size={18} />
                      </button>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1.5 line-clamp-2 group-hover:text-green-800 transition-colors">
                      {title}
                    </h3>

                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => {
                          const filled = idx < Math.round(averageRating);
                          return (
                            <Star
                              key={idx}
                              size={14}
                              className={filled ? "text-yellow-500" : "text-gray-300"}
                              fill={filled ? "currentColor" : "none"}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xs text-gray-500">
                        {reviewCount > 0
                          ? `${averageRating.toFixed(1)} (${reviewCount})`
                          : t("home.products.no_reviews") || "No reviews"}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-3 line-clamp-2 flex-1">
                      {desc}
                    </p>

                    {/* Price & Actions */}
                    <div className="mt-auto pt-4 border-t border-gray-100">
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="text-2xl font-bold text-green-800">
                          ₹{variant.price || "—"}
                        </span>
                        {hasDiscount(variant) && (
                          <span className="text-sm text-gray-500 line-through">
                            ₹{variant.compare_at_price}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-3">
                        {!isEbook && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCart(product);
                            }}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                              isInCart(product.id)
                                ? "bg-green-100 text-green-800 border border-green-300 cursor-default"
                                : "bg-green-50 hover:bg-green-100 text-green-800 border border-green-200"
                            }`}
                          >
                            {isInCart(product.id) ? (
                              <>
                                <CheckCircle2 size={16} />
                                {t("cart.added") || "Added"}
                              </>
                            ) : (
                              <>
                                <ShoppingCart size={16} />
                                {t("cart.add_to_cart") || "Add to Cart"}
                              </>
                            )}
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isEbook) {
                              navigate(`/ebooks/${slug}`, {
                                state: { returnTo: currentListQuery },
                              });
                            } else {
                              navigate(`/products/${slug}`, {
                                state: { productId: product.id, returnTo: currentListQuery },
                              });
                            }
                          }}
                          className="flex-1 py-2.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition"
                        >
                          {isEbook ? "Read Details" : (t("products.view_details") || "View Details")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {quickViewProduct && (
        <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialView="login"
      />
    </>
  );
};

export default Products;


// import React, { useEffect, useState } from "react";
// import { useSearchParams, useNavigate } from "react-router-dom";
// import {
//   ShoppingBag,
//   Loader,
//   Eye,
//   Star,
//   Search,
//   CheckCircle2,
//   ShoppingCart,
//   X,
//   Heart,
// } from "lucide-react";
// import { useLanguage } from "../../context/LanguageContext";
// import { useCart } from "../../context/CartContext";
// import { useWishlist } from "../../context/WishlistContext";
// import { useAuth } from "../../context/AuthContext";
// import QuickViewModal from "../../components/product/QuickViewModal";
// import { Helmet } from "react-helmet-async";
// import AuthModal from "../../components/common/AuthModal";
// import { slugifyTitle } from "../../utils/slug";

// // Helpers
// const getProductTitle = (product, lang = "en") => {
//   return product.titles?.[lang] || product.titles?.en || product.title || "";
// };

// const getProductDescription = (product, lang = "en") => {
//   const raw =
//     product.descriptions?.[lang] ||
//     product.descriptions?.en ||
//     product.body_html ||
//     "";
//   return raw.replace(/<[^>]+>/g, "").trim() || "No description available";
// };

// const Products = () => {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const searchQuery = searchParams.get("q") || "";
//   const typeQuery = searchParams.get("type") || ""; // "books" or empty

//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [quickViewProduct, setQuickViewProduct] = useState(null);

//   const { language, t } = useLanguage();
//   const { cart, addToCart, removeFromCart } = useCart();
//   const { user } = useAuth();
//   const { toggleWishlist, isInWishlist } = useWishlist();
//   const navigate = useNavigate();

//   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

//   useEffect(() => {
//     const fetchProducts = async () => {
//       setLoading(true);
//       setError(null);

//       try {
//         const url = new URL(`${import.meta.env.VITE_API_URL}/api/v1/site/products`);
//         if (searchQuery) url.searchParams.append("q", searchQuery);
//         url.searchParams.append("lang", language);

//         // Do NOT send product_type=Book — let frontend filter
//         // url.searchParams.append("product_type", typeQuery === "books" ? "Book" : "");

//         const res = await fetch(url);
//         if (!res.ok) throw new Error(`HTTP error ${res.status}`);

//         const data = await res.json();
//         let productsArray = data.products || data.data || data || [];

//         // Filter based on typeQuery
//         const filtered = productsArray.filter((p) => {
//           const pType = (p.product_type || "").trim().toLowerCase();

//           if (typeQuery === "books") {
//             // Accept any variation of "book" or "books"
//             return pType.includes("book");
//           }

//           // Default: exclude books
//           return !pType.includes("book");
//         });

//         setProducts(filtered);
//       } catch (err) {
//         console.error("Products fetch error:", err);
//         setError(t("products.error_fetch") || "Failed to load products.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProducts();
//   }, [searchQuery, typeQuery, language]);

//   const isInCart = (productId) => cart.some((item) => item.id === productId);

//   const toggleCart = (product) => {
//     if (isInCart(product.id)) {
//       removeFromCart(product.id);
//     } else {
//       const variant = product.variants?.[0] || {};
//       addToCart({
//         id: product.id,
//         title: getProductTitle(product, language),
//         price: Number(variant.price || 0),
//         image: product.images?.[0]?.src || "/placeholder.jpg",
//         type: "product",
//       });
//     }
//   };

//   const hasDiscount = (variant) => {
//     if (!variant) return false;
//     const compare = parseFloat(variant.compare_at_price || 0);
//     const price = parseFloat(variant.price || 0);
//     return compare > price && compare > 0;
//   };

//   const getDiscountPercentage = (variant) => {
//     if (!hasDiscount(variant)) return 0;
//     const original = parseFloat(variant.compare_at_price);
//     const current = parseFloat(variant.price);
//     return Math.round(((original - current) / original) * 100);
//   };

//   const handleQuickView = (e, product) => {
//     e.stopPropagation();
//     setQuickViewProduct(product);
//   };

//   const handleToggleWishlist = async (e, productId) => {
//     e.stopPropagation();
//     if (!user) {
//       setIsAuthModalOpen(true);
//       return;
//     }
//     await toggleWishlist(productId);
//   };

//   if (loading) {
//     return (
//       <div className="min-h-[70vh] flex flex-col items-center justify-center">
//         <Loader className="w-10 h-10 text-green-700 animate-spin mb-4" />
//         <p className="text-gray-600">{t("common.loading") || "Loading products..."}</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-[70vh] flex items-center justify-center px-4">
//         <div className="text-center max-w-md">
//           <p className="text-red-600 text-lg mb-4">{error}</p>
//           <button
//             onClick={() => window.location.reload()}
//             className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
//           >
//             {t("common.try_again") || "Try Again"}
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <>
//       <Helmet>
//         <title>
//           {searchQuery
//             ? `${t("products.search_results_for") || "Search results for"} "${searchQuery}"`
//             : typeQuery === "books"
//             ? t("products.books_title") || "Books – Jivan Darshan"
//             : t("products.page_title") || "Natural Health Products – Jivan Darshan"}
//         </title>
//         <meta
//           name="description"
//           content={
//             typeQuery === "books"
//               ? t("products.books_meta") ||
//                 "Explore our collection of wellness and naturopathy books."
//               : t("products.meta_description") ||
//                 "Discover natural wellness products, books, and tools for a healthy lifestyle."
//           }
//         />
//       </Helmet>

//      {typeQuery === "books" && (
//   <div className="bg-green-700 sticky top-0 z-50 mt-10 w-5xl justify-center mx-auto rounded-lg shadow-lg">
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white text-center py-2 text-sm font-medium">
//       📚 Special Offer: Get our eBook for just ₹9!
//       <span
//         onClick={() => navigate("/nds-live-workshop")}
//         className="ml-2 underline cursor-pointer font-semibold"
//       >
//         Buy Now
//       </span>
//     </div>
//   </div>
// )}

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
//         {/* Header / Search bar */}
//         {searchQuery && (
//           <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div className="flex items-center gap-3 text-gray-700">
//               <Search className="text-green-700" size={20} />
//               <span>
//                 {t("products.showing_results_for") || "Showing results for"}{" "}
//                 <strong className="text-green-800">"{searchQuery}"</strong>
//               </span>
//             </div>
//             <button
//               onClick={() => setSearchParams({})}
//               className="flex items-center gap-1.5 text-red-600 hover:text-red-700 font-medium"
//             >
//               <X size={16} />
//               {t("common.clear") || "Clear search"}
//             </button>
//           </div>
//         )}

//         {products.length === 0 ? (
//           <div className="py-20 text-center">
//             <ShoppingBag size={64} strokeWidth={1} className="mx-auto text-gray-300 mb-6" />
//             <h2 className="text-2xl font-medium text-gray-700 mb-3">
//               {typeQuery === "books"
//                 ? t("products.no_books_found") || "No books found"
//                 : t("products.no_products_found") || "No products found"}
//             </h2>
//             <p className="text-gray-500 mb-6">
//               {searchQuery
//                 ? t("products.try_different_search") || "Try a different search term"
//                 : t("products.check_back_later") || "Please check back later"}
//             </p>
//             {searchQuery && (
//               <button
//                 onClick={() => setSearchParams({})}
//                 className="px-6 py-2.5 bg-green-700 text-white rounded-lg hover:bg-green-800"
//               >
//                 {t("products.see_all") || "See all products"}
//               </button>
//             )}
            
            
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
//             {products.map((product) => {
//               const title = getProductTitle(product, language);
//               const desc = getProductDescription(product, language);
//               const variant = product.variants?.[0] || {};
//               const imageSrc = product.images?.[0]?.src || "/placeholder.jpg";
//               const slug = product.handle || slugifyTitle(title);
//               const averageRating = Number(product.reviewStats?.averageRating ?? 0);
//               const reviewCount = Number(product.reviewStats?.count ?? product.reviews?.length ?? 0);

//               return (
//                 <div
//                   key={product.id}
//                   onClick={() => navigate(`/products/${slug}`, { state: { productId: product.id } })}
//                   className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
//                 >
//                   {/* Image */}
//                   <div className="relative aspect-square bg-gray-50 overflow-hidden">
//                     <img
//                       src={imageSrc}
//                       alt={title}
//                       className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
//                       loading="lazy"
//                     />

//                     <button
//                       type="button"
//                       onClick={(e) => handleToggleWishlist(e, product.id)}
//                       className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${
//                         isInWishlist(product.id)
//                           ? "bg-red-50 text-red-600"
//                           : "bg-white/90 text-gray-700 hover:bg-green-700 hover:text-white"
//                       }`}
//                       aria-label="Toggle wishlist"
//                     >
//                       <Heart
//                         size={18}
//                         fill={isInWishlist(product.id) ? "currentColor" : "none"}
//                         strokeWidth={2}
//                       />
//                     </button>

//                     {hasDiscount(variant) && (
//                       <div className="absolute top-3 right-3 bg-green-700 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
//                         {getDiscountPercentage(variant)}% OFF
//                       </div>
//                     )}

//                     <button
//                       onClick={(e) => handleQuickView(e, product)}
//                       className="absolute bottom-3 right-3 bg-white/90 p-2.5 rounded-full shadow-lg hover:bg-green-700 hover:text-white transition-all opacity-0 group-hover:opacity-100"
//                     >
//                       <Eye size={18} />
//                     </button>
//                   </div>

//                   {/* Content */}
//                   <div className="p-5 flex flex-col flex-1">
//                     <h3 className="font-semibold text-lg text-gray-900 mb-1.5 line-clamp-2 group-hover:text-green-800 transition-colors">
//                       {title}
//                     </h3>

//                     <div className="flex items-center gap-2 mb-2">
//                       <div className="flex items-center gap-1">
//                         {Array.from({ length: 5 }).map((_, idx) => {
//                           const filled = idx < Math.round(averageRating);
//                           return (
//                             <Star
//                               key={idx}
//                               size={14}
//                               className={filled ? "text-yellow-500" : "text-gray-300"}
//                               fill={filled ? "currentColor" : "none"}
//                             />
//                           );
//                         })}
//                       </div>
//                       <span className="text-xs text-gray-500">
//                         {reviewCount > 0
//                           ? `${averageRating.toFixed(1)} (${reviewCount})`
//                           : t("home.products.no_reviews") || "No reviews"}
//                       </span>
//                     </div>

//                     <p className="text-gray-600 text-sm mb-3 line-clamp-2 flex-1">
//                       {desc}
//                     </p>

//                     {/* Price & Actions */}
//                     <div className="mt-auto pt-4 border-t border-gray-100">
//                       <div className="flex items-baseline gap-2 mb-3">
//                         <span className="text-2xl font-bold text-green-800">
//                           ₹{variant.price || "—"}
//                         </span>
//                         {hasDiscount(variant) && (
//                           <span className="text-sm text-gray-500 line-through">
//                             ₹{variant.compare_at_price}
//                           </span>
//                         )}
//                       </div>

//                       <div className="flex gap-3">
//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             toggleCart(product);
//                           }}
//                           className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
//                             isInCart(product.id)
//                               ? "bg-green-100 text-green-800 border border-green-300 cursor-default"
//                               : "bg-green-50 hover:bg-green-100 text-green-800 border border-green-200"
//                           }`}
//                         >
//                           {isInCart(product.id) ? (
//                             <>
//                               <CheckCircle2 size={16} />
//                               {t("cart.added") || "Added"}
//                             </>
//                           ) : (
//                             <>
//                               <ShoppingCart size={16} />
//                               {t("cart.add_to_cart") || "Add to Cart"}
//                             </>
//                           )}
//                         </button>

//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/products/${slug}`, { state: { productId: product.id } });
//                           }}
//                           className="flex-1 py-2.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition"
//                         >
//                           {t("products.view_details") || "View Details"}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       {quickViewProduct && (
//         <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
//       )}

//       <AuthModal
//         isOpen={isAuthModalOpen}
//         onClose={() => setIsAuthModalOpen(false)}
//         initialView="login"
//       />
//     </>
//   );
// };

// export default Products;







// // import React, { useEffect, useState } from "react";
// // import { useSearchParams, useNavigate } from "react-router-dom";
// // import {
// //   ShoppingBag,
// //   Loader,
// //   Eye,
// //   Star,
// //   Search,
// //   CheckCircle2,
// //   ShoppingCart,
// //   X,
// //   Heart,
// // } from "lucide-react";
// // import { useLanguage } from "../../context/LanguageContext";
// // import { useCart } from "../../context/CartContext";
// // import { useWishlist } from "../../context/WishlistContext";
// // import { useAuth } from "../../context/AuthContext";
// // import QuickViewModal from "../../components/product/QuickViewModal";
// // import { Helmet } from "react-helmet-async";
// // import AuthModal from "../../components/common/AuthModal";
// // import { slugifyTitle } from "../../utils/slug";

// // // Helpers
// // const getProductTitle = (product, lang = "en") => {
// //   return product.titles?.[lang] || product.titles?.en || product.title || "";
// // };

// // const getProductDescription = (product, lang = "en") => {
// //   const raw =
// //     product.descriptions?.[lang] ||
// //     product.descriptions?.en ||
// //     product.body_html ||
// //     "";
// //   return raw.replace(/<[^>]+>/g, "").trim() || "No description available";
// // };

// // const Products = () => {
// //   const [searchParams, setSearchParams] = useSearchParams();
// //   const searchQuery = searchParams.get("q") || "";
// //   const typeQuery = searchParams.get("type") || ""; // "books" or empty

// //   const [products, setProducts] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);
// //   const [quickViewProduct, setQuickViewProduct] = useState(null);

// //   const { language, t } = useLanguage();
// //   const { cart, addToCart, removeFromCart } = useCart();
// //   const { user } = useAuth();
// //   const { toggleWishlist, isInWishlist } = useWishlist();
// //   const navigate = useNavigate();

// //   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

// //   useEffect(() => {
// //     const fetchProducts = async () => {
// //       setLoading(true);
// //       setError(null);

// //       try {
// //         const url = new URL(`${import.meta.env.VITE_API_URL}/api/v1/site/products`);
// //         if (searchQuery) url.searchParams.append("q", searchQuery);
// //         url.searchParams.append("lang", language);

// //         // Do NOT send product_type=Book — let frontend filter
// //         // url.searchParams.append("product_type", typeQuery === "books" ? "Book" : "");

// //         const res = await fetch(url);
// //         if (!res.ok) throw new Error(`HTTP error ${res.status}`);

// //         const data = await res.json();
// //         let productsArray = data.products || data.data || data || [];

// //         // Filter based on typeQuery
// //         const filtered = productsArray.filter((p) => {
// //           const pType = (p.product_type || "").trim().toLowerCase();

// //           if (typeQuery === "books") {
// //             // Accept any variation of "book" or "books"
// //             return pType.includes("book");
// //           }

// //           // Default: exclude books
// //           return !pType.includes("book");
// //         });

// //         setProducts(filtered);
// //       } catch (err) {
// //         console.error("Products fetch error:", err);
// //         setError(t("products.error_fetch") || "Failed to load products.");
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     fetchProducts();
// //   }, [searchQuery, typeQuery, language]);

// //   const isInCart = (productId) => cart.some((item) => item.id === productId);

// //   const toggleCart = (product) => {
// //     if (isInCart(product.id)) {
// //       removeFromCart(product.id);
// //     } else {
// //       const variant = product.variants?.[0] || {};
// //       addToCart({
// //         id: product.id,
// //         title: getProductTitle(product, language),
// //         price: Number(variant.price || 0),
// //         image: product.images?.[0]?.src || "/placeholder.jpg",
// //         type: "product",
// //       });
// //     }
// //   };

// //   const hasDiscount = (variant) => {
// //     if (!variant) return false;
// //     const compare = parseFloat(variant.compare_at_price || 0);
// //     const price = parseFloat(variant.price || 0);
// //     return compare > price && compare > 0;
// //   };

// //   const getDiscountPercentage = (variant) => {
// //     if (!hasDiscount(variant)) return 0;
// //     const original = parseFloat(variant.compare_at_price);
// //     const current = parseFloat(variant.price);
// //     return Math.round(((original - current) / original) * 100);
// //   };

// //   const handleQuickView = (e, product) => {
// //     e.stopPropagation();
// //     setQuickViewProduct(product);
// //   };

// //   const handleToggleWishlist = async (e, productId) => {
// //     e.stopPropagation();
// //     if (!user) {
// //       setIsAuthModalOpen(true);
// //       return;
// //     }
// //     await toggleWishlist(productId);
// //   };

// //   if (loading) {
// //     return (
// //       <div className="min-h-[70vh] flex flex-col items-center justify-center">
// //         <Loader className="w-10 h-10 text-green-700 animate-spin mb-4" />
// //         <p className="text-gray-600">{t("common.loading") || "Loading products..."}</p>
// //       </div>
// //     );
// //   }

// //   if (error) {
// //     return (
// //       <div className="min-h-[70vh] flex items-center justify-center px-4">
// //         <div className="text-center max-w-md">
// //           <p className="text-red-600 text-lg mb-4">{error}</p>
// //           <button
// //             onClick={() => window.location.reload()}
// //             className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
// //           >
// //             {t("common.try_again") || "Try Again"}
// //           </button>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <>
// //       <Helmet>
// //         <title>
// //           {searchQuery
// //             ? `${t("products.search_results_for") || "Search results for"} "${searchQuery}"`
// //             : typeQuery === "books"
// //             ? t("products.books_title") || "Books – Jivan Darshan"
// //             : t("products.page_title") || "Natural Health Products – Jivan Darshan"}
// //         </title>
// //         <meta
// //           name="description"
// //           content={
// //             typeQuery === "books"
// //               ? t("products.books_meta") ||
// //                 "Explore our collection of wellness and naturopathy books."
// //               : t("products.meta_description") ||
// //                 "Discover natural wellness products, books, and tools for a healthy lifestyle."
// //           }
// //         />
// //       </Helmet>

// //       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
// //         {/* Header / Search bar */}
// //         {searchQuery && (
// //           <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
// //             <div className="flex items-center gap-3 text-gray-700">
// //               <Search className="text-green-700" size={20} />
// //               <span>
// //                 {t("products.showing_results_for") || "Showing results for"}{" "}
// //                 <strong className="text-green-800">"{searchQuery}"</strong>
// //               </span>
// //             </div>
// //             <button
// //               onClick={() => setSearchParams({})}
// //               className="flex items-center gap-1.5 text-red-600 hover:text-red-700 font-medium"
// //             >
// //               <X size={16} />
// //               {t("common.clear") || "Clear search"}
// //             </button>
// //           </div>
// //         )}

// //         {products.length === 0 ? (
// //           <div className="py-20 text-center">
// //             <ShoppingBag size={64} strokeWidth={1} className="mx-auto text-gray-300 mb-6" />
// //             <h2 className="text-2xl font-medium text-gray-700 mb-3">
// //               {typeQuery === "books"
// //                 ? t("products.no_books_found") || "No books found"
// //                 : t("products.no_products_found") || "No products found"}
// //             </h2>
// //             <p className="text-gray-500 mb-6">
// //               {searchQuery
// //                 ? t("products.try_different_search") || "Try a different search term"
// //                 : t("products.check_back_later") || "Please check back later"}
// //             </p>
// //             {searchQuery && (
// //               <button
// //                 onClick={() => setSearchParams({})}
// //                 className="px-6 py-2.5 bg-green-700 text-white rounded-lg hover:bg-green-800"
// //               >
// //                 {t("products.see_all") || "See all products"}
// //               </button>
// //             )}
// //           </div>
// //         ) : (
// //           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
// //             {products.map((product) => {
// //               const title = getProductTitle(product, language);
// //               const desc = getProductDescription(product, language);
// //               const variant = product.variants?.[0] || {};
// //               const imageSrc = product.images?.[0]?.src || "/placeholder.jpg";
// //               const slug = product.handle || slugifyTitle(title);
// //               const averageRating = Number(product.reviewStats?.averageRating ?? 0);
// //               const reviewCount = Number(product.reviewStats?.count ?? product.reviews?.length ?? 0);

// //               return (
// //                 <div
// //                   key={product.id}
// //                   onClick={() => navigate(`/products/${slug}`, { state: { productId: product.id } })}
// //                   className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
// //                 >
// //                   {/* Image */}
// //                   <div className="relative aspect-square bg-gray-50 overflow-hidden">
// //                     <img
// //                       src={imageSrc}
// //                       alt={title}
// //                       className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
// //                       loading="lazy"
// //                     />

// //                     <button
// //                       type="button"
// //                       onClick={(e) => handleToggleWishlist(e, product.id)}
// //                       className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${
// //                         isInWishlist(product.id)
// //                           ? "bg-red-50 text-red-600"
// //                           : "bg-white/90 text-gray-700 hover:bg-green-700 hover:text-white"
// //                       }`}
// //                       aria-label="Toggle wishlist"
// //                     >
// //                       <Heart
// //                         size={18}
// //                         fill={isInWishlist(product.id) ? "currentColor" : "none"}
// //                         strokeWidth={2}
// //                       />
// //                     </button>

// //                     {hasDiscount(variant) && (
// //                       <div className="absolute top-3 right-3 bg-green-700 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
// //                         {getDiscountPercentage(variant)}% OFF
// //                       </div>
// //                     )}

// //                     <button
// //                       onClick={(e) => handleQuickView(e, product)}
// //                       className="absolute bottom-3 right-3 bg-white/90 p-2.5 rounded-full shadow-lg hover:bg-green-700 hover:text-white transition-all opacity-0 group-hover:opacity-100"
// //                     >
// //                       <Eye size={18} />
// //                     </button>
// //                   </div>

// //                   {/* Content */}
// //                   <div className="p-5 flex flex-col flex-1">
// //                     <h3 className="font-semibold text-lg text-gray-900 mb-1.5 line-clamp-2 group-hover:text-green-800 transition-colors">
// //                       {title}
// //                     </h3>

// //                     <div className="flex items-center gap-2 mb-2">
// //                       <div className="flex items-center gap-1">
// //                         {Array.from({ length: 5 }).map((_, idx) => {
// //                           const filled = idx < Math.round(averageRating);
// //                           return (
// //                             <Star
// //                               key={idx}
// //                               size={14}
// //                               className={filled ? "text-yellow-500" : "text-gray-300"}
// //                               fill={filled ? "currentColor" : "none"}
// //                             />
// //                           );
// //                         })}
// //                       </div>
// //                       <span className="text-xs text-gray-500">
// //                         {reviewCount > 0
// //                           ? `${averageRating.toFixed(1)} (${reviewCount})`
// //                           : t("home.products.no_reviews") || "No reviews"}
// //                       </span>
// //                     </div>

// //                     <p className="text-gray-600 text-sm mb-3 line-clamp-2 flex-1">
// //                       {desc}
// //                     </p>

// //                     {/* Price & Actions */}
// //                     <div className="mt-auto pt-4 border-t border-gray-100">
// //                       <div className="flex items-baseline gap-2 mb-3">
// //                         <span className="text-2xl font-bold text-green-800">
// //                           ₹{variant.price || "—"}
// //                         </span>
// //                         {hasDiscount(variant) && (
// //                           <span className="text-sm text-gray-500 line-through">
// //                             ₹{variant.compare_at_price}
// //                           </span>
// //                         )}
// //                       </div>

// //                       <div className="flex gap-3">
// //                         <button
// //                           onClick={(e) => {
// //                             e.stopPropagation();
// //                             toggleCart(product);
// //                           }}
// //                           className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
// //                             isInCart(product.id)
// //                               ? "bg-green-100 text-green-800 border border-green-300 cursor-default"
// //                               : "bg-green-50 hover:bg-green-100 text-green-800 border border-green-200"
// //                           }`}
// //                         >
// //                           {isInCart(product.id) ? (
// //                             <>
// //                               <CheckCircle2 size={16} />
// //                               {t("cart.added") || "Added"}
// //                             </>
// //                           ) : (
// //                             <>
// //                               <ShoppingCart size={16} />
// //                               {t("cart.add_to_cart") || "Add to Cart"}
// //                             </>
// //                           )}
// //                         </button>

// //                         <button
// //                           onClick={(e) => {
// //                             e.stopPropagation();
// //                             navigate(`/products/${slug}`, { state: { productId: product.id } });
// //                           }}
// //                           className="flex-1 py-2.5 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 transition"
// //                         >
// //                           {t("products.view_details") || "View Details"}
// //                         </button>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 </div>
// //               );
// //             })}
// //           </div>
// //         )}
// //       </div>

// //       {quickViewProduct && (
// //         <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
// //       )}

// //       <AuthModal
// //         isOpen={isAuthModalOpen}
// //         onClose={() => setIsAuthModalOpen(false)}
// //         initialView="login"
// //       />
// //     </>
// //   );
// // };

// // export default Products;
