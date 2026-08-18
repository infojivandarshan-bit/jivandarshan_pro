import React, { useEffect, useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Info,
  Loader,
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import RecentlyViewed from "../../components/product/RecentlyViewed";
import { addToRecentlyViewed } from "../../utils/recentlyViewed";
import YouMayAlsoLike from "../../components/product/YouMayAlsoLike";
import ReviewsSection from "../../components/product/ReviewsSection";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";
import AuthModal from "../../components/common/AuthModal";
import { useLanguage } from "../../context/LanguageContext";

// ────────────────────────────────────────────────
// Helpers for multilingual content
// ────────────────────────────────────────────────
const getProductTitle = (product, lang = "en") => {
  return product?.titles?.[lang] || product?.titles?.en || product?.title || "";
};

const getProductDescriptionHtml = (
  product,
  lang = "en",
  fallbackHtml = "<p>No description available.</p>",
) => {
  return (
    product?.descriptions?.[lang] ||
    product?.descriptions?.en ||
    product?.body_html ||
    fallbackHtml
  );
};

const ProductDetail = () => {
  const { identifier } = useParams(); // :identifier = handle or shopify_id
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || "/products";

  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Variant & option selection
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Image gallery
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  // Auth modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  // ────────────────────────────────────────────────
  // Fetch product using identifier (handle preferred)
  // ────────────────────────────────────────────────
  useEffect(() => {
    if (!identifier) {
      setError("Invalid product URL");
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        const url = `${
          import.meta.env.VITE_API_URL
        }/api/v1/site/products/${identifier}?lang=${language}`;

        const response = await axios.get(url);
        const fetched = response.data.product || response.data;

        if (!fetched) {
          throw new Error("Product not found");
        }

        setProduct(fetched);
        addToRecentlyViewed(fetched);
      } catch (err) {
        console.error("Product fetch failed:", err);
        setError(t("product.not_found") || "Product not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [identifier, language]);

  // ────────────────────────────────────────────────
  // Variant / Option logic (your existing code - kept mostly same)
  // ────────────────────────────────────────────────
  const productOptions = useMemo(() => product?.options || [], [product]);

  const availableOptionValues = useMemo(() => {
    if (!product?.variants) return {};

    const result = {};
    productOptions.forEach((opt) => {
      const key = opt.name;
      const values = new Set();

      product.variants.forEach((v) => {
        const matches = productOptions.every((o) => {
          const selected = selectedOptions[o.name];
          return !selected || selected === v[`option${o.position}`];
        });

        if (matches && v[`option${opt.position}`]) {
          values.add(v[`option${opt.position}`]);
        }
      });

      result[key] = Array.from(values).sort((a, b) => a.localeCompare(b));
    });

    return result;
  }, [product?.variants, productOptions, selectedOptions]);

  // Auto-select first available value
  useEffect(() => {
    const updated = { ...selectedOptions };
    let changed = false;

    productOptions.forEach((opt) => {
      const key = opt.name;
      const available = availableOptionValues[key] || [];
      if (!updated[key] && available.length > 0) {
        updated[key] = available[0];
        changed = true;
      }
    });

    if (changed) setSelectedOptions(updated);
  }, [availableOptionValues, productOptions]);

  // Find matching variant
  useEffect(() => {
    if (!product?.variants || productOptions.length === 0) return;

    const variant = product.variants.find((v) =>
      productOptions.every(
        (opt) => v[`option${opt.position}`] === selectedOptions[opt.name]
      )
    );

    setSelectedVariant(variant || null);
  }, [selectedOptions, product?.variants, productOptions]);

  // ────────────────────────────────────────────────
  // Image gallery logic
  // ────────────────────────────────────────────────
  const currentImagePool = useMemo(() => {
    if (!product?.images) return [];

    if (selectedVariant?.id) {
      const variantImages = product.images.filter((img) =>
        img.variant_ids?.includes(selectedVariant.id)
      );
      if (variantImages.length > 0) return variantImages;
    }

    return product.images;
  }, [product?.images, selectedVariant]);

  const currentPoolLength = currentImagePool.length;

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [selectedVariant]);

  const currentImage =
    currentImagePool[selectedImageIndex]?.src ||
    product?.images?.[0]?.src ||
    "/placeholder.jpg";

  // Touch swipe
  const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
  const handleTouchMove = (e) => setTouchEndX(e.touches[0].clientX);
  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50 && currentPoolLength > 1) {
      if (diff > 0) {
        setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength);
      } else {
        setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength);
      }
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  // ────────────────────────────────────────────────
  // Discount calculation
  // ────────────────────────────────────────────────
  const hasDiscount =
    selectedVariant?.compare_at_price &&
    parseFloat(selectedVariant.compare_at_price) > parseFloat(selectedVariant.price);

  const discountPercent = hasDiscount
    ? Math.round(
        ((parseFloat(selectedVariant.compare_at_price) -
          parseFloat(selectedVariant.price)) /
          parseFloat(selectedVariant.compare_at_price)) *
          100
      )
    : 0;

  // ────────────────────────────────────────────────
  // Cart & Wishlist actions
  // ────────────────────────────────────────────────
  const handleAddToCart = () => {
    if (!selectedVariant) return;

    const titleParts = productOptions
      .map((opt) => selectedOptions[opt.name])
      .filter(Boolean);

    addToCart({
      id: product.id,
      variantId: selectedVariant.id,
      title: `${getProductTitle(product, language)} - ${titleParts.join(" / ")}`,
      price: Number(selectedVariant.price),
      image: currentImagePool[0]?.src || "/placeholder.jpg",
      quantity,
    });
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (product) {
      if (wishlistBusy) return;
      setWishlistBusy(true);
      try {
        await toggleWishlist(product.id);
      } finally {
        setWishlistBusy(false);
      }
    }
  };

  const isFavorited = product ? isInWishlist(product.id) : false;

  // ────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-12 h-12 text-green-900 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <Info className="w-20 h-20 text-red-500 mb-6" />
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {error || "Product Not Found"}
        </h2>
        <button
          onClick={() => navigate(returnTo)}
          className="px-8 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
        >
          Back to Products
        </button>
      </div>
    );
  }

  const title = getProductTitle(product, language);
  const descriptionHtml = getProductDescriptionHtml(
    product,
    language,
    `<p>${t("Courses.noDescription") || "No description available."}</p>`,
  );
/*  */
  // 🔍 SEO Metafields
  const seoTitle = product.seo_title || `${title} | Jivan Darshan`;
  const seoDescription = product.seo_description || descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 160);

  return (
    <>
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:image" content={product.images?.[0]?.src || ""} />
        <link rel="canonical" href={`${window.location.origin}/products/${identifier}`} />
      </Helmet>

      <div className="bg-gradient-to-br from-green-50 via-gray-50 to-green-50 min-h-screen pb-16">
        {/* Back button */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <button
            onClick={() => navigate(returnTo)}
            className="flex items-center gap-2 text-gray-700 hover:text-green-900 transition font-medium"
          >
            <ArrowLeft size={20} />
            Back to Products
          </button>
        </div>

        {/* Main content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Image Gallery */}
            <div className="lg:sticky lg:top-8">
              {hasDiscount && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="bg-green-900 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                    {discountPercent}% OFF
                  </span>
                </div>
              )}

              <div
                className="relative rounded-2xl overflow-hidden shadow-2xl bg-white group"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <img
                  src={currentImage}
                  alt={title}
                  className="w-full h-[400px] sm:h-[500px] lg:h-[600px] object-cover"
                />

                {currentPoolLength > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength)
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                    >
                      <ChevronLeft size={24} className="text-green-900" />
                    </button>
                    <button
                      onClick={() =>
                        setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                    >
                      <ChevronRight size={24} className="text-green-900" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {currentPoolLength > 1 && (
                <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                  {currentImagePool.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                        idx === selectedImageIndex
                          ? "border-green-900 shadow-md"
                          : "border-gray-200 hover:border-green-600"
                      }`}
                    >
                      <img src={img.src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-8">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                {title}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={22}
                      className={
                        i < Math.round(product.reviewStats?.averageRating || 0)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  {product.reviewStats?.averageRating?.toFixed(1) || "0.0"}{" "}
                  ({product.reviewStats?.count || 0} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-end gap-4">
                <span className="text-4xl sm:text-5xl font-bold text-green-900">
                  ₹{selectedVariant?.price || "—"}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-2xl text-gray-500 line-through">
                      ₹{selectedVariant.compare_at_price}
                    </span>
                    <span className="text-lg font-medium text-green-700">
                      ({discountPercent}% off)
                    </span>
                  </>
                )}
              </div>

              {/* Variant Options */}
              {productOptions.map((option) => {
                const values = availableOptionValues[option.name] || [];
                if (values.length <= 1) return null;

                return (
                  <div key={option.name} className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {option.name}:
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {values.map((val) => (
                        <button
                          key={val}
                          onClick={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [option.name]: val,
                            }))
                          }
                          className={`px-5 py-2.5 rounded-full border-2 text-sm sm:text-base transition-all ${
                            selectedOptions[option.name] === val
                              ? "bg-green-900 text-white border-green-900 shadow-md"
                              : "border-gray-300 hover:border-green-700 hover:bg-green-50"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Quantity + Wishlist + Add to Cart */}
              <div className="space-y-6 pt-4">
                <div className="flex items-center gap-6">
                  {/* Quantity */}
                  <div className="flex items-center border border-gray-300 rounded-full overflow-hidden bg-white shadow-sm">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
                    >
                      –
                    </button>
                    <span className="w-14 text-center text-xl font-bold text-gray-900">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  {/* Wishlist */}
                  <button
                    onClick={handleToggleWishlist}
                    disabled={wishlistBusy}
                    className={`w-14 h-14 flex items-center justify-center rounded-full border-2 transition-all ${
                      isFavorited
                        ? "bg-red-50 border-red-500 text-red-600 shadow-md"
                        : "border-gray-300 hover:border-green-700 hover:bg-green-50"
                    } ${wishlistBusy ? "opacity-60 cursor-not-allowed" : ""}`}
                  >
                    <Heart
                      className="w-7 h-7"
                      fill={isFavorited ? "currentColor" : "none"}
                      strokeWidth={2}
                    />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedVariant}
                  className={`w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
                    selectedVariant
                      ? "bg-green-900 text-white hover:bg-green-800 shadow-lg"
                      : "bg-gray-300 text-gray-600 cursor-not-allowed"
                  }`}
                >
                  <ShoppingCart size={22} />
                  {selectedVariant ? "Add to Cart" : "Select options first"}
                </button>
              </div>

              {/* Description */}
              <div className="prose prose-lg max-w-none text-gray-700 mt-10">
                <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
              </div>
            </div>
          </div>
        </div>

        {/* Sections */}
        <ReviewsSection productId={product.id} />
        <YouMayAlsoLike currentProductId={product.id} />
        <RecentlyViewed currentProductId={product.id} />

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialView="login"
        />
      </div>
    </>
  );
};

export default ProductDetail;


// // import React, { useEffect, useState, useMemo } from "react";
// // import { Helmet } from "react-helmet-async";
// // import { useParams, useNavigate } from "react-router-dom";
// // import axios from "axios";
// // import {
// //   ArrowLeft,
// //   Star,
// //   ShoppingCart,
// //   Info,
// //   Loader,
// //   ChevronLeft,
// //   ChevronRight,
// //   Heart,
// // } from "lucide-react";
// // import { useCart } from "../../context/CartContext";
// // import RecentlyViewed from "../../components/product/RecentlyViewed";
// // import { addToRecentlyViewed } from "../../utils/recentlyViewed";
// // import YouMayAlsoLike from "../../components/product/YouMayAlsoLike";
// // import ReviewsSection from "../../components/product/ReviewsSection";
// // import { useAuth } from "../../context/AuthContext";
// // import { useWishlist } from "../../context/WishlistContext";
// // import AuthModal from "../../components/common/AuthModal";
// // import { useLanguage } from "../../context/LanguageContext";

// // // ────────────────────────────────────────────────
// // // Helpers for multilingual content
// // // ────────────────────────────────────────────────
// // const getProductTitle = (product, lang = "en") => {
// //   return product?.titles?.[lang] || product?.titles?.en || product?.title || "";
// // };

// // const getProductDescriptionHtml = (
// //   product,
// //   lang = "en",
// //   fallbackHtml = "<p>No description available.</p>",
// // ) => {
// //   return (
// //     product?.descriptions?.[lang] ||
// //     product?.descriptions?.en ||
// //     product?.body_html ||
// //     fallbackHtml
// //   );
// // };

// // const ProductDetail = () => {
// //   const { identifier } = useParams(); // :identifier = handle or shopify_id
// //   const { language, t } = useLanguage();
// //   const navigate = useNavigate();

// //   const { user } = useAuth();
// //   const { toggleWishlist, isInWishlist } = useWishlist();
// //   const { addToCart } = useCart();

// //   const [product, setProduct] = useState(null);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);

// //   // Variant & option selection
// //   const [selectedOptions, setSelectedOptions] = useState({});
// //   const [selectedVariant, setSelectedVariant] = useState(null);
// //   const [quantity, setQuantity] = useState(1);

// //   // Image gallery
// //   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
// //   const [touchStartX, setTouchStartX] = useState(null);
// //   const [touchEndX, setTouchEndX] = useState(null);

// //   // Auth modal
// //   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
// //   const [wishlistBusy, setWishlistBusy] = useState(false);

// //   // ────────────────────────────────────────────────
// //   // Fetch product using identifier (handle preferred)
// //   // ────────────────────────────────────────────────
// //   useEffect(() => {
// //     if (!identifier) {
// //       setError("Invalid product URL");
// //       setLoading(false);
// //       return;
// //     }

// //     const fetchProduct = async () => {
// //       try {
// //         setLoading(true);
// //         setError(null);

// //         const url = `${
// //           import.meta.env.VITE_API_URL
// //         }/api/v1/site/products/${identifier}?lang=${language}`;

// //         const response = await axios.get(url);
// //         const fetched = response.data.product || response.data;

// //         if (!fetched) {
// //           throw new Error("Product not found");
// //         }

// //         setProduct(fetched);
// //         addToRecentlyViewed(fetched);
// //       } catch (err) {
// //         console.error("Product fetch failed:", err);
// //         setError(t("product.not_found") || "Product not found or unavailable.");
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     fetchProduct();
// //   }, [identifier, language]);

// //   // ────────────────────────────────────────────────
// //   // Variant / Option logic (your existing code - kept mostly same)
// //   // ────────────────────────────────────────────────
// //   const productOptions = useMemo(() => product?.options || [], [product]);

// //   const availableOptionValues = useMemo(() => {
// //     if (!product?.variants) return {};

// //     const result = {};
// //     productOptions.forEach((opt) => {
// //       const key = opt.name;
// //       const values = new Set();

// //       product.variants.forEach((v) => {
// //         const matches = productOptions.every((o) => {
// //           const selected = selectedOptions[o.name];
// //           return !selected || selected === v[`option${o.position}`];
// //         });

// //         if (matches && v[`option${opt.position}`]) {
// //           values.add(v[`option${opt.position}`]);
// //         }
// //       });

// //       result[key] = Array.from(values).sort((a, b) => a.localeCompare(b));
// //     });

// //     return result;
// //   }, [product?.variants, productOptions, selectedOptions]);

// //   // Auto-select first available value
// //   useEffect(() => {
// //     const updated = { ...selectedOptions };
// //     let changed = false;

// //     productOptions.forEach((opt) => {
// //       const key = opt.name;
// //       const available = availableOptionValues[key] || [];
// //       if (!updated[key] && available.length > 0) {
// //         updated[key] = available[0];
// //         changed = true;
// //       }
// //     });

// //     if (changed) setSelectedOptions(updated);
// //   }, [availableOptionValues, productOptions]);

// //   // Find matching variant
// //   useEffect(() => {
// //     if (!product?.variants || productOptions.length === 0) return;

// //     const variant = product.variants.find((v) =>
// //       productOptions.every(
// //         (opt) => v[`option${opt.position}`] === selectedOptions[opt.name]
// //       )
// //     );

// //     setSelectedVariant(variant || null);
// //   }, [selectedOptions, product?.variants, productOptions]);

// //   // ────────────────────────────────────────────────
// //   // Image gallery logic
// //   // ────────────────────────────────────────────────
// //   const currentImagePool = useMemo(() => {
// //     if (!product?.images) return [];

// //     if (selectedVariant?.id) {
// //       const variantImages = product.images.filter((img) =>
// //         img.variant_ids?.includes(selectedVariant.id)
// //       );
// //       if (variantImages.length > 0) return variantImages;
// //     }

// //     return product.images;
// //   }, [product?.images, selectedVariant]);

// //   const currentPoolLength = currentImagePool.length;

// //   useEffect(() => {
// //     setSelectedImageIndex(0);
// //   }, [selectedVariant]);

// //   const currentImage =
// //     currentImagePool[selectedImageIndex]?.src ||
// //     product?.images?.[0]?.src ||
// //     "/placeholder.jpg";

// //   // Touch swipe
// //   const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
// //   const handleTouchMove = (e) => setTouchEndX(e.touches[0].clientX);
// //   const handleTouchEnd = () => {
// //     if (!touchStartX || !touchEndX) return;
// //     const diff = touchStartX - touchEndX;
// //     if (Math.abs(diff) > 50 && currentPoolLength > 1) {
// //       if (diff > 0) {
// //         setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength);
// //       } else {
// //         setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength);
// //       }
// //     }
// //     setTouchStartX(null);
// //     setTouchEndX(null);
// //   };

// //   // ────────────────────────────────────────────────
// //   // Discount calculation
// //   // ────────────────────────────────────────────────
// //   const hasDiscount =
// //     selectedVariant?.compare_at_price &&
// //     parseFloat(selectedVariant.compare_at_price) > parseFloat(selectedVariant.price);

// //   const discountPercent = hasDiscount
// //     ? Math.round(
// //         ((parseFloat(selectedVariant.compare_at_price) -
// //           parseFloat(selectedVariant.price)) /
// //           parseFloat(selectedVariant.compare_at_price)) *
// //           100
// //       )
// //     : 0;

// //   // ────────────────────────────────────────────────
// //   // Cart & Wishlist actions
// //   // ────────────────────────────────────────────────
// //   const handleAddToCart = () => {
// //     if (!selectedVariant) return;

// //     const titleParts = productOptions
// //       .map((opt) => selectedOptions[opt.name])
// //       .filter(Boolean);

// //     addToCart({
// //       id: product.id,
// //       variantId: selectedVariant.id,
// //       title: `${getProductTitle(product, language)} - ${titleParts.join(" / ")}`,
// //       price: Number(selectedVariant.price),
// //       image: currentImagePool[0]?.src || "/placeholder.jpg",
// //       quantity,
// //     });
// //   };

// //   const handleToggleWishlist = async () => {
// //     if (!user) {
// //       setIsAuthModalOpen(true);
// //       return;
// //     }
// //     if (product) {
// //       if (wishlistBusy) return;
// //       setWishlistBusy(true);
// //       try {
// //         await toggleWishlist(product.id);
// //       } finally {
// //         setWishlistBusy(false);
// //       }
// //     }
// //   };

// //   const isFavorited = product ? isInWishlist(product.id) : false;

// //   // ────────────────────────────────────────────────
// //   // Render
// //   // ────────────────────────────────────────────────
// //   if (loading) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center">
// //         <Loader className="w-12 h-12 text-green-900 animate-spin" />
// //       </div>
// //     );
// //   }

// //   if (error || !product) {
// //     return (
// //       <div className="min-h-screen flex flex-col items-center justify-center p-6">
// //         <Info className="w-20 h-20 text-red-500 mb-6" />
// //         <h2 className="text-3xl font-bold text-gray-900 mb-4">
// //           {error || "Product Not Found"}
// //         </h2>
// //         <button
// //           onClick={() => navigate("/products")}
// //           className="px-8 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
// //         >
// //           Back to Products
// //         </button>
// //       </div>
// //     );
// //   }

// //   const title = getProductTitle(product, language);
// //   const descriptionHtml = getProductDescriptionHtml(
// //     product,
// //     language,
// //     `<p>${t("Courses.noDescription") || "No description available."}</p>`,
// //   );

// //   return (
// //     <>
// //       <Helmet>
// //         <title>{title} | Jivan Darshan</title>
// //         <meta name="description" content={descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 160)} />
// //         <meta property="og:title" content={title} />
// //         <meta property="og:description" content={descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 160)} />
// //         <meta property="og:image" content={product.images?.[0]?.src || ""} />
// //         <link rel="canonical" href={`${window.location.origin}/products/${identifier}`} />
// //       </Helmet>

// //       <div className="bg-gradient-to-br from-green-50 via-gray-50 to-green-50 min-h-screen pb-16">
// //         {/* Back button */}
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
// //           <button
// //             onClick={() => navigate("/products")}
// //             className="flex items-center gap-2 text-gray-700 hover:text-green-900 transition font-medium"
// //           >
// //             <ArrowLeft size={20} />
// //             Back to Products
// //           </button>
// //         </div>

// //         {/* Main content */}
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
// //           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
// //             {/* Image Gallery */}
// //             <div className="lg:sticky lg:top-8">
// //               {hasDiscount && (
// //                 <div className="absolute top-4 left-4 z-10">
// //                   <span className="bg-green-900 text-white px-4 py-2 rounded-full font-bold shadow-lg">
// //                     {discountPercent}% OFF
// //                   </span>
// //                 </div>
// //               )}

// //               <div
// //                 className="relative rounded-2xl overflow-hidden shadow-2xl bg-white group"
// //                 onTouchStart={handleTouchStart}
// //                 onTouchMove={handleTouchMove}
// //                 onTouchEnd={handleTouchEnd}
// //               >
// //                 <img
// //                   src={currentImage}
// //                   alt={title}
// //                   className="w-full h-[400px] sm:h-[500px] lg:h-[600px] object-cover"
// //                 />

// //                 {currentPoolLength > 1 && (
// //                   <>
// //                     <button
// //                       onClick={() =>
// //                         setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength)
// //                       }
// //                       className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
// //                     >
// //                       <ChevronLeft size={24} className="text-green-900" />
// //                     </button>
// //                     <button
// //                       onClick={() =>
// //                         setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength)
// //                       }
// //                       className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
// //                     >
// //                       <ChevronRight size={24} className="text-green-900" />
// //                     </button>
// //                   </>
// //                 )}
// //               </div>

// //               {/* Thumbnails */}
// //               {currentPoolLength > 1 && (
// //                 <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
// //                   {currentImagePool.map((img, idx) => (
// //                     <button
// //                       key={idx}
// //                       onClick={() => setSelectedImageIndex(idx)}
// //                       className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
// //                         idx === selectedImageIndex
// //                           ? "border-green-900 shadow-md"
// //                           : "border-gray-200 hover:border-green-600"
// //                       }`}
// //                     >
// //                       <img src={img.src} alt="" className="w-full h-full object-cover" />
// //                     </button>
// //                   ))}
// //                 </div>
// //               )}
// //             </div>

// //             {/* Product Info */}
// //             <div className="space-y-8">
// //               <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
// //                 {title}
// //               </h1>

// //               {/* Rating */}
// //               <div className="flex items-center gap-3">
// //                 <div className="flex">
// //                   {[...Array(5)].map((_, i) => (
// //                     <Star
// //                       key={i}
// //                       size={22}
// //                       className={
// //                         i < Math.round(product.reviewStats?.averageRating || 0)
// //                           ? "fill-yellow-400 text-yellow-400"
// //                           : "text-gray-300"
// //                       }
// //                     />
// //                   ))}
// //                 </div>
// //                 <span className="text-gray-600">
// //                   {product.reviewStats?.averageRating?.toFixed(1) || "0.0"}{" "}
// //                   ({product.reviewStats?.count || 0} reviews)
// //                 </span>
// //               </div>

// //               {/* Price */}
// //               <div className="flex items-end gap-4">
// //                 <span className="text-4xl sm:text-5xl font-bold text-green-900">
// //                   ₹{selectedVariant?.price || "—"}
// //                 </span>
// //                 {hasDiscount && (
// //                   <>
// //                     <span className="text-2xl text-gray-500 line-through">
// //                       ₹{selectedVariant.compare_at_price}
// //                     </span>
// //                     <span className="text-lg font-medium text-green-700">
// //                       ({discountPercent}% off)
// //                     </span>
// //                   </>
// //                 )}
// //               </div>

// //               {/* Variant Options */}
// //               {productOptions.map((option) => {
// //                 const values = availableOptionValues[option.name] || [];
// //                 if (values.length <= 1) return null;

// //                 return (
// //                   <div key={option.name} className="space-y-3">
// //                     <h3 className="text-lg font-semibold text-gray-800">
// //                       {option.name}:
// //                     </h3>
// //                     <div className="flex flex-wrap gap-3">
// //                       {values.map((val) => (
// //                         <button
// //                           key={val}
// //                           onClick={() =>
// //                             setSelectedOptions((prev) => ({
// //                               ...prev,
// //                               [option.name]: val,
// //                             }))
// //                           }
// //                           className={`px-5 py-2.5 rounded-full border-2 text-sm sm:text-base transition-all ${
// //                             selectedOptions[option.name] === val
// //                               ? "bg-green-900 text-white border-green-900 shadow-md"
// //                               : "border-gray-300 hover:border-green-700 hover:bg-green-50"
// //                           }`}
// //                         >
// //                           {val}
// //                         </button>
// //                       ))}
// //                     </div>
// //                   </div>
// //                 );
// //               })}

// //               {/* Quantity + Wishlist + Add to Cart */}
// //               <div className="space-y-6 pt-4">
// //                 <div className="flex items-center gap-6">
// //                   {/* Quantity */}
// //                   <div className="flex items-center border border-gray-300 rounded-full overflow-hidden bg-white shadow-sm">
// //                     <button
// //                       onClick={() => setQuantity((q) => Math.max(1, q - 1))}
// //                       className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
// //                     >
// //                       –
// //                     </button>
// //                     <span className="w-14 text-center text-xl font-bold text-gray-900">
// //                       {quantity}
// //                     </span>
// //                     <button
// //                       onClick={() => setQuantity((q) => q + 1)}
// //                       className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
// //                     >
// //                       +
// //                     </button>
// //                   </div>

// //                   {/* Wishlist */}
// //                   <button
// //                     onClick={handleToggleWishlist}
// //                     disabled={wishlistBusy}
// //                     className={`w-14 h-14 flex items-center justify-center rounded-full border-2 transition-all ${
// //                       isFavorited
// //                         ? "bg-red-50 border-red-500 text-red-600 shadow-md"
// //                         : "border-gray-300 hover:border-green-700 hover:bg-green-50"
// //                     } ${wishlistBusy ? "opacity-60 cursor-not-allowed" : ""}`}
// //                   >
// //                     <Heart
// //                       className="w-7 h-7"
// //                       fill={isFavorited ? "currentColor" : "none"}
// //                       strokeWidth={2}
// //                     />
// //                   </button>
// //                 </div>

// //                 {/* Add to Cart */}
// //                 <button
// //                   onClick={handleAddToCart}
// //                   disabled={!selectedVariant}
// //                   className={`w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
// //                     selectedVariant
// //                       ? "bg-green-900 text-white hover:bg-green-800 shadow-lg"
// //                       : "bg-gray-300 text-gray-600 cursor-not-allowed"
// //                   }`}
// //                 >
// //                   <ShoppingCart size={22} />
// //                   {selectedVariant ? "Add to Cart" : "Select options first"}
// //                 </button>
// //               </div>

// //               {/* Description */}
// //               <div className="prose prose-lg max-w-none text-gray-700 mt-10">
// //                 <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
// //               </div>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Sections */}
// //         <ReviewsSection productId={product.id} />
// //         <YouMayAlsoLike currentProductId={product.id} />
// //         <RecentlyViewed currentProductId={product.id} />

// //         {/* Auth Modal */}
// //         <AuthModal
// //           isOpen={isAuthModalOpen}
// //           onClose={() => setIsAuthModalOpen(false)}
// //           initialView="login"
// //         />
// //       </div>
// //     </>
// //   );
// // };

// // export default ProductDetail;



// import React, { useEffect, useState, useMemo } from "react";
// import { Helmet } from "react-helmet-async";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import {
//   ArrowLeft,
//   Star,
//   ShoppingCart,
//   Info,
//   Loader,
//   ChevronLeft,
//   ChevronRight,
//   Heart,
// } from "lucide-react";
// import { useCart } from "../../context/CartContext";
// import RecentlyViewed from "../../components/product/RecentlyViewed";
// import { addToRecentlyViewed } from "../../utils/recentlyViewed";
// import YouMayAlsoLike from "../../components/product/YouMayAlsoLike";
// import ReviewsSection from "../../components/product/ReviewsSection";
// import { useAuth } from "../../context/AuthContext";
// import { useWishlist } from "../../context/WishlistContext";
// import AuthModal from "../../components/common/AuthModal";
// import { useLanguage } from "../../context/LanguageContext";

// // ────────────────────────────────────────────────
// // Helpers for multilingual content
// // ────────────────────────────────────────────────
// const getProductTitle = (product, lang = "en") => {
//   return product?.titles?.[lang] || product?.titles?.en || product?.title || "";
// };

// const getProductDescriptionHtml = (
//   product,
//   lang = "en",
//   fallbackHtml = "<p>No description available.</p>",
// ) => {
//   return (
//     product?.descriptions?.[lang] ||
//     product?.descriptions?.en ||
//     product?.body_html ||
//     fallbackHtml
//   );
// };

// const ProductDetail = () => {
//   const { identifier } = useParams(); // :identifier = handle or shopify_id
//   const { language, t } = useLanguage();
//   const navigate = useNavigate();

//   const { user } = useAuth();
//   const { toggleWishlist, isInWishlist } = useWishlist();
//   const { addToCart } = useCart();

//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // Variant & option selection
//   const [selectedOptions, setSelectedOptions] = useState({});
//   const [selectedVariant, setSelectedVariant] = useState(null);
//   const [quantity, setQuantity] = useState(1);

//   // Image gallery
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
//   const [touchStartX, setTouchStartX] = useState(null);
//   const [touchEndX, setTouchEndX] = useState(null);

//   // Auth modal
//   const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
//   const [wishlistBusy, setWishlistBusy] = useState(false);

//   // ────────────────────────────────────────────────
//   // Fetch product using identifier (handle preferred)
//   // ────────────────────────────────────────────────
//   useEffect(() => {
//     if (!identifier) {
//       setError("Invalid product URL");
//       setLoading(false);
//       return;
//     }

//     const fetchProduct = async () => {
//       try {
//         setLoading(true);
//         setError(null);

//         const url = `${
//           import.meta.env.VITE_API_URL
//         }/api/v1/site/products/${identifier}?lang=${language}`;

//         const response = await axios.get(url);
//         const fetched = response.data.product || response.data;

//         if (!fetched) {
//           throw new Error("Product not found");
//         }

//         setProduct(fetched);
//         addToRecentlyViewed(fetched);
//       } catch (err) {
//         console.error("Product fetch failed:", err);
//         setError(t("product.not_found") || "Product not found or unavailable.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProduct();
//   }, [identifier, language]);

//   // ────────────────────────────────────────────────
//   // Variant / Option logic (your existing code - kept mostly same)
//   // ────────────────────────────────────────────────
//   const productOptions = useMemo(() => product?.options || [], [product]);

//   const availableOptionValues = useMemo(() => {
//     if (!product?.variants) return {};

//     const result = {};
//     productOptions.forEach((opt) => {
//       const key = opt.name;
//       const values = new Set();

//       product.variants.forEach((v) => {
//         const matches = productOptions.every((o) => {
//           const selected = selectedOptions[o.name];
//           return !selected || selected === v[`option${o.position}`];
//         });

//         if (matches && v[`option${opt.position}`]) {
//           values.add(v[`option${opt.position}`]);
//         }
//       });

//       result[key] = Array.from(values).sort((a, b) => a.localeCompare(b));
//     });

//     return result;
//   }, [product?.variants, productOptions, selectedOptions]);

//   // Auto-select first available value
//   useEffect(() => {
//     const updated = { ...selectedOptions };
//     let changed = false;

//     productOptions.forEach((opt) => {
//       const key = opt.name;
//       const available = availableOptionValues[key] || [];
//       if (!updated[key] && available.length > 0) {
//         updated[key] = available[0];
//         changed = true;
//       }
//     });

//     if (changed) setSelectedOptions(updated);
//   }, [availableOptionValues, productOptions]);

//   // Find matching variant
//   useEffect(() => {
//     if (!product?.variants || productOptions.length === 0) return;

//     const variant = product.variants.find((v) =>
//       productOptions.every(
//         (opt) => v[`option${opt.position}`] === selectedOptions[opt.name]
//       )
//     );

//     setSelectedVariant(variant || null);
//   }, [selectedOptions, product?.variants, productOptions]);

//   // ────────────────────────────────────────────────
//   // Image gallery logic
//   // ────────────────────────────────────────────────
//   const currentImagePool = useMemo(() => {
//     if (!product?.images) return [];

//     if (selectedVariant?.id) {
//       const variantImages = product.images.filter((img) =>
//         img.variant_ids?.includes(selectedVariant.id)
//       );
//       if (variantImages.length > 0) return variantImages;
//     }

//     return product.images;
//   }, [product?.images, selectedVariant]);

//   const currentPoolLength = currentImagePool.length;

//   useEffect(() => {
//     setSelectedImageIndex(0);
//   }, [selectedVariant]);

//   const currentImage =
//     currentImagePool[selectedImageIndex]?.src ||
//     product?.images?.[0]?.src ||
//     "/placeholder.jpg";

//   // Touch swipe
//   const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
//   const handleTouchMove = (e) => setTouchEndX(e.touches[0].clientX);
//   const handleTouchEnd = () => {
//     if (!touchStartX || !touchEndX) return;
//     const diff = touchStartX - touchEndX;
//     if (Math.abs(diff) > 50 && currentPoolLength > 1) {
//       if (diff > 0) {
//         setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength);
//       } else {
//         setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength);
//       }
//     }
//     setTouchStartX(null);
//     setTouchEndX(null);
//   };

//   // ────────────────────────────────────────────────
//   // Discount calculation
//   // ────────────────────────────────────────────────
//   const hasDiscount =
//     selectedVariant?.compare_at_price &&
//     parseFloat(selectedVariant.compare_at_price) > parseFloat(selectedVariant.price);

//   const discountPercent = hasDiscount
//     ? Math.round(
//         ((parseFloat(selectedVariant.compare_at_price) -
//           parseFloat(selectedVariant.price)) /
//           parseFloat(selectedVariant.compare_at_price)) *
//           100
//       )
//     : 0;

//   // ────────────────────────────────────────────────
//   // Cart & Wishlist actions
//   // ────────────────────────────────────────────────
//   const handleAddToCart = () => {
//     if (!selectedVariant) return;

//     const titleParts = productOptions
//       .map((opt) => selectedOptions[opt.name])
//       .filter(Boolean);

//     addToCart({
//       id: product.id,
//       variantId: selectedVariant.id,
//       title: `${getProductTitle(product, language)} - ${titleParts.join(" / ")}`,
//       price: Number(selectedVariant.price),
//       image: currentImagePool[0]?.src || "/placeholder.jpg",
//       quantity,
//     });
//   };

//   const handleToggleWishlist = async () => {
//     if (!user) {
//       setIsAuthModalOpen(true);
//       return;
//     }
//     if (product) {
//       if (wishlistBusy) return;
//       setWishlistBusy(true);
//       try {
//         await toggleWishlist(product.id);
//       } finally {
//         setWishlistBusy(false);
//       }
//     }
//   };

//   const isFavorited = product ? isInWishlist(product.id) : false;

//   // ────────────────────────────────────────────────
//   // Render
//   // ────────────────────────────────────────────────
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <Loader className="w-12 h-12 text-green-900 animate-spin" />
//       </div>
//     );
//   }

//   if (error || !product) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center p-6">
//         <Info className="w-20 h-20 text-red-500 mb-6" />
//         <h2 className="text-3xl font-bold text-gray-900 mb-4">
//           {error || "Product Not Found"}
//         </h2>
//         <button
//           onClick={() => navigate("/products")}
//           className="px-8 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
//         >
//           Back to Products
//         </button>
//       </div>
//     );
//   }

//   const title = getProductTitle(product, language);
//   const descriptionHtml = getProductDescriptionHtml(
//     product,
//     language,
//     `<p>${t("Courses.noDescription") || "No description available."}</p>`,
//   );

//   // 🔍 SEO Metafields
//   const seoTitle = product.seo_title || `${title} | Jivan Darshan`;
//   const seoDescription = product.seo_description || descriptionHtml.replace(/<[^>]+>/g, "").slice(0, 160);

//   return (
//     <>
//       <Helmet>
//         <title>{seoTitle}</title>
//         <meta name="description" content={seoDescription} />
//         <meta property="og:title" content={seoTitle} />
//         <meta property="og:description" content={seoDescription} />
//         <meta property="og:image" content={product.images?.[0]?.src || ""} />
//         <link rel="canonical" href={`${window.location.origin}/products/${identifier}`} />
//       </Helmet>

//       <div className="bg-gradient-to-br from-green-50 via-gray-50 to-green-50 min-h-screen pb-16">
//         {/* Back button */}
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
//           <button
//             onClick={() => navigate("/products")}
//             className="flex items-center gap-2 text-gray-700 hover:text-green-900 transition font-medium"
//           >
//             <ArrowLeft size={20} />
//             Back to Products
//           </button>
//         </div>

//         {/* Main content */}
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
//             {/* Image Gallery */}
//             <div className="lg:sticky lg:top-8">
//               {hasDiscount && (
//                 <div className="absolute top-4 left-4 z-10">
//                   <span className="bg-green-900 text-white px-4 py-2 rounded-full font-bold shadow-lg">
//                     {discountPercent}% OFF
//                   </span>
//                 </div>
//               )}

//               <div
//                 className="relative rounded-2xl overflow-hidden shadow-2xl bg-white group"
//                 onTouchStart={handleTouchStart}
//                 onTouchMove={handleTouchMove}
//                 onTouchEnd={handleTouchEnd}
//               >
//                 <img
//                   src={currentImage}
//                   alt={title}
//                   className="w-full h-[400px] sm:h-[500px] lg:h-[600px] object-cover"
//                 />

//                 {currentPoolLength > 1 && (
//                   <>
//                     <button
//                       onClick={() =>
//                         setSelectedImageIndex((prev) => (prev - 1 + currentPoolLength) % currentPoolLength)
//                       }
//                       className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
//                     >
//                       <ChevronLeft size={24} className="text-green-900" />
//                     </button>
//                     <button
//                       onClick={() =>
//                         setSelectedImageIndex((prev) => (prev + 1) % currentPoolLength)
//                       }
//                       className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
//                     >
//                       <ChevronRight size={24} className="text-green-900" />
//                     </button>
//                   </>
//                 )}
//               </div>

//               {/* Thumbnails */}
//               {currentPoolLength > 1 && (
//                 <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
//                   {currentImagePool.map((img, idx) => (
//                     <button
//                       key={idx}
//                       onClick={() => setSelectedImageIndex(idx)}
//                       className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
//                         idx === selectedImageIndex
//                           ? "border-green-900 shadow-md"
//                           : "border-gray-200 hover:border-green-600"
//                       }`}
//                     >
//                       <img src={img.src} alt="" className="w-full h-full object-cover" />
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* Product Info */}
//             <div className="space-y-8">
//               <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
//                 {title}
//               </h1>

//               {/* Rating */}
//               <div className="flex items-center gap-3">
//                 <div className="flex">
//                   {[...Array(5)].map((_, i) => (
//                     <Star
//                       key={i}
//                       size={22}
//                       className={
//                         i < Math.round(product.reviewStats?.averageRating || 0)
//                           ? "fill-yellow-400 text-yellow-400"
//                           : "text-gray-300"
//                       }
//                     />
//                   ))}
//                 </div>
//                 <span className="text-gray-600">
//                   {product.reviewStats?.averageRating?.toFixed(1) || "0.0"}{" "}
//                   ({product.reviewStats?.count || 0} reviews)
//                 </span>
//               </div>

//               {/* Price */}
//               <div className="flex items-end gap-4">
//                 <span className="text-4xl sm:text-5xl font-bold text-green-900">
//                   ₹{selectedVariant?.price || "—"}
//                 </span>
//                 {hasDiscount && (
//                   <>
//                     <span className="text-2xl text-gray-500 line-through">
//                       ₹{selectedVariant.compare_at_price}
//                     </span>
//                     <span className="text-lg font-medium text-green-700">
//                       ({discountPercent}% off)
//                     </span>
//                   </>
//                 )}
//               </div>

//               {/* Variant Options */}
//               {productOptions.map((option) => {
//                 const values = availableOptionValues[option.name] || [];
//                 if (values.length <= 1) return null;

//                 return (
//                   <div key={option.name} className="space-y-3">
//                     <h3 className="text-lg font-semibold text-gray-800">
//                       {option.name}:
//                     </h3>
//                     <div className="flex flex-wrap gap-3">
//                       {values.map((val) => (
//                         <button
//                           key={val}
//                           onClick={() =>
//                             setSelectedOptions((prev) => ({
//                               ...prev,
//                               [option.name]: val,
//                             }))
//                           }
//                           className={`px-5 py-2.5 rounded-full border-2 text-sm sm:text-base transition-all ${
//                             selectedOptions[option.name] === val
//                               ? "bg-green-900 text-white border-green-900 shadow-md"
//                               : "border-gray-300 hover:border-green-700 hover:bg-green-50"
//                           }`}
//                         >
//                           {val}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 );
//               })}

//               {/* Quantity + Wishlist + Add to Cart */}
//               <div className="space-y-6 pt-4">
//                 <div className="flex items-center gap-6">
//                   {/* Quantity */}
//                   <div className="flex items-center border border-gray-300 rounded-full overflow-hidden bg-white shadow-sm">
//                     <button
//                       onClick={() => setQuantity((q) => Math.max(1, q - 1))}
//                       className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
//                     >
//                       –
//                     </button>
//                     <span className="w-14 text-center text-xl font-bold text-gray-900">
//                       {quantity}
//                     </span>
//                     <button
//                       onClick={() => setQuantity((q) => q + 1)}
//                       className="w-12 h-12 flex items-center justify-center text-xl font-bold text-gray-700 hover:bg-gray-100"
//                     >
//                       +
//                     </button>
//                   </div>

//                   {/* Wishlist */}
//                   <button
//                     onClick={handleToggleWishlist}
//                     disabled={wishlistBusy}
//                     className={`w-14 h-14 flex items-center justify-center rounded-full border-2 transition-all ${
//                       isFavorited
//                         ? "bg-red-50 border-red-500 text-red-600 shadow-md"
//                         : "border-gray-300 hover:border-green-700 hover:bg-green-50"
//                     } ${wishlistBusy ? "opacity-60 cursor-not-allowed" : ""}`}
//                   >
//                     <Heart
//                       className="w-7 h-7"
//                       fill={isFavorited ? "currentColor" : "none"}
//                       strokeWidth={2}
//                     />
//                   </button>
//                 </div>

//                 {/* Add to Cart */}
//                 <button
//                   onClick={handleAddToCart}
//                   disabled={!selectedVariant}
//                   className={`w-full py-4 px-8 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${
//                     selectedVariant
//                       ? "bg-green-900 text-white hover:bg-green-800 shadow-lg"
//                       : "bg-gray-300 text-gray-600 cursor-not-allowed"
//                   }`}
//                 >
//                   <ShoppingCart size={22} />
//                   {selectedVariant ? "Add to Cart" : "Select options first"}
//                 </button>
//               </div>

//               {/* Description */}
//               <div className="prose prose-lg max-w-none text-gray-700 mt-10">
//                 <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Sections */}
//         <ReviewsSection productId={product.id} />
//         <YouMayAlsoLike currentProductId={product.id} />
//         <RecentlyViewed currentProductId={product.id} />

//         {/* Auth Modal */}
//         <AuthModal
//           isOpen={isAuthModalOpen}
//           onClose={() => setIsAuthModalOpen(false)}
//           initialView="login"
//         />
//       </div>
//     </>
//   );
// };

// export default ProductDetail;
