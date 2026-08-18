// src/components/YouMayAlsoLike.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, ArrowRight, ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import QuickViewModal from "./QuickViewModal";
import AuthModal from "../common/AuthModal";

const YouMayAlsoLike = ({ currentProductId }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/v1/site/products?lang=${language}&limit=20`
        );

        let fetchedProducts = [];
        if (response.data?.products) {
          fetchedProducts = response.data.products;
        } else if (Array.isArray(response.data)) {
          fetchedProducts = response.data;
        } else if (response.data?.data) {
          fetchedProducts = response.data.data;
        }

        // Remove current product & shuffle + take 8
        const filtered = fetchedProducts.filter((p) => p.id !== currentProductId);
        const shuffled = [...filtered].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 8);

        setProducts(selected);
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      } finally {
        setLoading(false);
      }
    };

    if (currentProductId) {
      fetchRecommendations();
    }
  }, [currentProductId, language]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % products.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleQuickView = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const handleToggleWishlist = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleWishlist(productId);
  };

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-green-50 to-gray-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-600 text-lg">Loading recommendations...</p>
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="py-16 bg-gradient-to-br from-green-50 to-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
          {t("home.workshops.you_may_also_like_this") || "You May Also Like"}
        </h2>

        {/* Mobile Slider */}
        <div className="block md:hidden relative">
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg"
          >
            <ChevronLeft className="w-6 h-6 text-green-900" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg"
          >
            <ChevronRight className="w-6 h-6 text-green-900" />
          </button>

          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {products.map((product) => (
                <div key={product.id} className="w-full flex-shrink-0 px-2">
                  <ProductCard
                    product={product}
                    onQuickView={(e) => handleQuickView(product, e)}
                    onToggleWishlist={(e) => handleToggleWishlist(e, product.id)}
                    isWishlisted={isInWishlist(product.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
          {products.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(e) => handleQuickView(product, e)}
              onToggleWishlist={(e) => handleToggleWishlist(e, product.id)}
              isWishlisted={isInWishlist(product.id)}
            />
          ))}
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

// ────────────────────────────────────────────────
// Reusable Product Card Component
// ────────────────────────────────────────────────
const ProductCard = ({ product, onQuickView, onToggleWishlist, isWishlisted }) => {
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  // Get translated title
  const title =
    product.titles?.[language] ||
    product.titles?.en ||
    product.title ||
    "Untitled Product";

  // Primary image
  const primaryImage = product.images?.[0]?.src || "/placeholder.jpg";

  const firstVariant = product.variants?.[0] || {};

  const hasDiscount =
    firstVariant.compare_at_price &&
    parseFloat(firstVariant.compare_at_price) > parseFloat(firstVariant.price);

  const discountPercent = hasDiscount
    ? Math.round(
        ((parseFloat(firstVariant.compare_at_price) -
          parseFloat(firstVariant.price)) /
          parseFloat(firstVariant.compare_at_price)) *
          100
      )
    : 0;

  const savings = hasDiscount
    ? (parseFloat(firstVariant.compare_at_price) -
       parseFloat(firstVariant.price)).toFixed(0)
    : 0;

  const averageRating = Number(product.reviewStats?.averageRating ?? 0);
  const reviewCount = Number(product.reviewStats?.count ?? product.reviews?.length ?? 0);

  return (
    <div
      onClick={() => navigate(`/products/${product.handle}`)}
      className="group bg-white rounded-xl border border-gray-200 hover:shadow-2xl hover:border-green-600 transition-all duration-300 overflow-hidden flex flex-col h-full cursor-pointer"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={primaryImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        <button
          type="button"
          onClick={onToggleWishlist}
          className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${
            isWishlisted
              ? "bg-red-50 text-red-600"
              : "bg-white/90 text-gray-700 hover:bg-green-700 hover:text-white"
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} strokeWidth={2} />
        </button>

        {hasDiscount && (
          <div className="absolute top-3 right-3 bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
            {discountPercent}% OFF
          </div>
        )}

        <button
          onClick={onQuickView}
          className="absolute bottom-3 right-3 bg-white p-3 rounded-full shadow-lg hover:bg-green-700 hover:text-white transition-all opacity-0 group-hover:opacity-100"
        >
          <Eye size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-green-800 transition-colors">
          {title}
        </h3>

        {/* Rating */}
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

        {/* Price */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-green-900">
              ₹{firstVariant.price || "—"}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                ₹{firstVariant.compare_at_price}
              </span>
            )}
          </div>

          {hasDiscount && savings > 0 && (
            <div className="mt-1 text-xs text-green-700 font-medium">
              Save ₹{savings}
            </div>
          )}

          {/* View Details Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.handle}`);
            }}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-green-900 text-white py-2.5 rounded-lg hover:bg-green-800 transition font-medium text-sm"
          >
            View Details
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default YouMayAlsoLike;
