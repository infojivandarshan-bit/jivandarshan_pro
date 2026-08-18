import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  CheckCircle2,
  ArrowRight,
  Heart,
  Star,
} from "lucide-react";
import QuickViewModal from "./QuickViewModal";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import AuthModal from "../common/AuthModal";
import { toast } from "react-hot-toast";

// Note: If you don't have a slugify function yet, either add one or rely only on product.handle
const slugifyTitle = (title) => {
  return title
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

const getRecentlyViewed = () => {
  try {
    const items = localStorage.getItem("recentlyViewedProducts");
    return items ? JSON.parse(items) : [];
  } catch (e) {
    console.error("Failed to parse recentlyViewed:", e);
    return [];
  }
};

const RecentlyViewed = ({ currentProductId }) => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { cart, addToCart, removeFromCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Re-load & filter whenever language or currentProductId changes
  useEffect(() => {
    const items = getRecentlyViewed()
      .filter((item) => item.id !== currentProductId)
      .slice(0, 12);

    setRecentlyViewed(items);
  }, [language, currentProductId]);

  const scrollContainerRef = useRef(null);

  const scrollLeft = () => {
    scrollContainerRef.current?.scrollBy({ left: -340, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollContainerRef.current?.scrollBy({ left: +340, behavior: "smooth" });
  };

  const handleQuickView = (product, e) => {
    e.preventDefault();
    e.stopPropagation();

    const normalized = {
      ...product,
      // Try current language → English → original title
      titles:
        product.titles && typeof product.titles === "object"
          ? product.titles
          : { [language]: product.title || "Product" },

      images: product.images || (product.image ? [{ src: product.image }] : []),
      variants: product.variants?.length
        ? product.variants
        : product.price
        ? [{ id: "default", title: "Default", price: product.price, compare_at_price: product.compare_at_price || null }]
        : [],
      reviewStats: product.reviewStats || { count: 0, averageRating: 0 },
      // If you also want multi-language description, do similar logic here
      body_html:
        product.body_html?.[language] ||
        product.body_html?.en ||
        product.body_html ||
        product.description ||
        "<p>No description available</p>",
    };

    setQuickViewProduct(normalized);
  };

  const handleToggleWishlist = async (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleWishlist(product.id);
  };

  const isInCart = (id) => cart.some((item) => item.id === id);

  const toggleCart = (product) => {
    const variant = product.variants?.[0] || {};
    const price = Number(variant.price || product.price || 0);
    const imageSrc = product.images?.[0]?.src || product.image || "/placeholder.jpg";

    const productTitle =
      product.titles?.[language] ||
      product.titles?.en ||
      product.title ||
      "Product";

    if (isInCart(product.id)) {
      removeFromCart(product.id);
      toast.success(t("cart.removed") || "Removed from cart");
    } else {
      addToCart({
        id: product.id,
        title: productTitle,
        price,
        image: imageSrc,
        type: "product",
      });
      toast.success(t("cart.added") || "Added to cart");
    }
  };

  const hasDiscount = (variant) => {
    if (!variant?.compare_at_price) return false;
    const compare = Number(variant.compare_at_price);
    const price = Number(variant.price || 0);
    return compare > price && compare > 0;
  };

  const getDiscountPercentage = (variant) => {
    if (!hasDiscount(variant)) return 0;
    const original = Number(variant.compare_at_price);
    const current = Number(variant.price);
    return Math.round(((original - current) / original) * 100);
  };

  const getSavings = (variant) => {
    if (!hasDiscount(variant)) return 0;
    return Math.round(Number(variant.compare_at_price) - Number(variant.price));
  };

  if (recentlyViewed.length === 0) return null;

  return (
    <section className="bg-gradient-to-br from-green-50 to-gray-50 py-16 mt-16">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
          {t("home.workshops.recently_viewed") || "Recently Viewed Products"}
        </h2>

        <div className="relative group">
          <button
            onClick={scrollLeft}
            className="absolute -left-4 lg:-left-8 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-3 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-6 h-6 text-green-900" />
          </button>

          <button
            onClick={scrollRight}
            className="absolute -right-4 lg:-right-8 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white p-3 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-6 h-6 text-green-900" />
          </button>

          <div
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-6 snap-x snap-mandatory"
          >
            {recentlyViewed.map((product) => {
              // ── Title ───────────────────────────────────────────────
              const title =
                product.titles?.[language] ||
                product.titles?.en ||
                product.titles?.hi ||
                product.title ||
                "Product";

              const imageSrc = product.images?.[0]?.src || product.image || "/placeholder.jpg";

              const variant = product.variants?.[0] || {};
              const price = Number(variant.price || product.price || 0);
              const comparePrice = Number(variant.compare_at_price || product.compare_at_price || 0);
              const averageRating = Number(product.reviewStats?.averageRating ?? 0);
              const reviewCount = Number(product.reviewStats?.count ?? product.reviews?.length ?? 0);

              // Use handle if available — fallback to slugified title
              const slug = product.handle || slugifyTitle(title);

              return (
                <div
                  key={product.id}
                  onClick={() => navigate(`/products/${slug}`)}
                  className="group flex-shrink-0 w-72 sm:w-80 bg-white rounded-xl border border-gray-200 hover:shadow-xl hover:border-green-600 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer snap-start"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-50">
                    <img
                      src={imageSrc}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(product, e)}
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
                      <div className="absolute top-3 right-3 bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                        {getDiscountPercentage(variant)}% OFF
                      </div>
                    )}

                    <button
                      onClick={(e) => handleQuickView(product, e)}
                      className="absolute bottom-3 right-3 bg-white p-3 rounded-full shadow-lg hover:bg-green-700 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                      aria-label="Quick view"
                    >
                      <Eye size={20} />
                    </button>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-green-800 transition-colors">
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

                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-2xl font-bold text-green-900">
                          ₹{price.toFixed(0)}
                        </span>

                        {hasDiscount(variant) && (
                          <>
                            <span className="text-sm text-gray-500 line-through">
                              ₹{comparePrice.toFixed(0)}
                            </span>
                            <span className="text-xs font-medium text-green-700">
                              Save ₹{getSavings(variant)}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCart(product);
                          }}
                          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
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

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/products/${slug}`);
                          }}
                          className="flex-1 py-2.5 bg-green-900 text-white rounded-lg hover:bg-green-800 transition font-medium text-sm flex items-center justify-center gap-2"
                        >
                          {t("products.view_details") || "View Details"}
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialView="login"
      />
    </section>
  );
};

export default RecentlyViewed;
