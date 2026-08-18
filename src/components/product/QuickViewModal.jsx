import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Star,ArrowRight } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import { toast } from "react-hot-toast";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";

const QuickViewModal = ({ product, onClose }) => {
  const { t, language } = useLanguage();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  // Get translated title safely
  const title =
    product?.titles?.[language] ||
    product?.titles?.en ||
    product?.title ||
    "Product";

  useEffect(() => {
    if (product) {
      // Auto-select first variant
      const firstVariant = product.variants?.[0] || null;
      setSelectedVariant(firstVariant);
      setSelectedImageIndex(0);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const images = product.images || [];
  const hasMultipleImages = images.length > 1;

  const currentImage =
    images[selectedImageIndex]?.src ||
    product.image?.src ||
    "/placeholder.jpg";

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

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast.error(t("cart.select_variant") || "Please select a variant");
      return;
    }

    const price = Number(selectedVariant.price || 0);

    addToCart({
      id: product.id,
      variantId: selectedVariant.id,
      title: title,
      variantTitle: selectedVariant.title || "Default",
      price,
      image: currentImage,
      quantity,
      product, // optional - for later use
    });

    toast.success(`${title} added to cart!`);
    onClose();
  };

  const handleViewDetails = () => {
    const slug = product.handle || slugifyTitle(title);
    navigate(`/products/${slug}`, { state: { productId: product.id } });
    onClose();
  };

  const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
  const handleTouchMove = (e) => setTouchEndX(e.touches[0].clientX);
  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50 && hasMultipleImages) {
      if (diff > 0) {
        setSelectedImageIndex((prev) => (prev + 1) % images.length);
      } else {
        setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const avgRating = Number(product.reviewStats?.averageRating || 0);
  const reviewCount = product.reviewStats?.count || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col lg:flex-row relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-3 rounded-full bg-white/90 hover:bg-gray-100 shadow-lg transition"
        >
          <X size={26} className="text-gray-800" />
        </button>

        {/* Image Section */}
        <div className="w-full lg:w-1/2 bg-gray-50 p-6 lg:p-8 flex flex-col">
          <div
            className="relative group overflow-hidden rounded-xl bg-white shadow-md flex-1 min-h-[300px] lg:min-h-[500px]"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={currentImage}
              alt={title}
              className="w-full h-full object-contain lg:object-cover rounded-lg select-none"
              draggable={false}
            />

            {hasMultipleImages && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length)
                  }
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronLeft className="w-6 h-6 text-green-900" />
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) => (prev + 1) % images.length)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronRight className="w-6 h-6 text-green-900" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {hasMultipleImages && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === selectedImageIndex
                      ? "border-green-900 shadow-md scale-105"
                      : "border-gray-200 hover:border-green-600"
                  }`}
                >
                  <img src={img.src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 leading-tight">
            {title}
          </h2>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={20}
                  className={i < Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                />
              ))}
            </div>
            <span className="text-gray-600 font-medium">
             ({reviewCount} {reviewCount === 1 ? t("reviews.review") : t("reviews.reviews")})
            </span>
          </div>

          {/* Price */}
          <div className="bg-green-50 rounded-xl p-6 mb-8 border border-green-100">
            {selectedVariant ? (
              <div className="space-y-2">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-4xl font-bold text-green-900">
                    ₹{Number(selectedVariant.price || 0).toFixed(0)}
                  </span>

                  {hasDiscount(selectedVariant) && (
                    <>
                      <span className="text-xl line-through text-gray-500">
                        ₹{Number(selectedVariant.compare_at_price).toFixed(0)}
                      </span>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">
                        {getDiscountPercentage(selectedVariant)}% OFF
                      </span>
                    </>
                  )}
                </div>

                {hasDiscount(selectedVariant) && (
                  <p className="text-green-700 font-medium">
                    Save ₹
                    {(
                      Number(selectedVariant.compare_at_price) -
                      Number(selectedVariant.price)
                    ).toFixed(0)}
                  </p>
                )}
              </div>
            ) : (
              <span className="text-2xl text-gray-500">Select variant to see price</span>
            )}
          </div>

          {/* Variant Selector */}
          {product.variants?.length > 1 && (
            <div className="mb-8">
              <h3 className="font-semibold text-gray-800 mb-3">{t("products.select_variant") || "Select Variant"}:</h3>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-5 py-2.5 rounded-full border-2 font-medium transition-all text-sm ${
                      selectedVariant?.id === variant.id
                        ? "bg-green-900 text-white border-green-900 shadow-md"
                        : "border-gray-300 hover:border-green-700 hover:bg-green-50"
                    }`}
                  >
                    {variant.title || "Default"}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="flex flex-col sm:flex-row items-stretch gap-4 mb-8">
            <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-12 h-12 flex items-center justify-center text-2xl font-bold text-gray-700 hover:bg-gray-100 rounded-l-xl"
              >
                –
              </button>
              <span className="px-6 text-xl font-semibold min-w-14 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-12 h-12 flex items-center justify-center text-2xl font-bold text-gray-700 hover:bg-gray-100 rounded-r-xl"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!selectedVariant}
              className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
                selectedVariant
                  ? "bg-green-900 text-white hover:bg-green-800 shadow-lg"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
            >
              <ShoppingCart size={20} />
              {t("cart.add_to_cart") || "Add to Cart"}
            </button>
          </div>

          {/* View Details */}
          <button
            onClick={handleViewDetails}
            className="w-full border-2 border-green-900 text-green-900 font-bold py-3.5 rounded-xl hover:bg-green-900 hover:text-white transition flex items-center justify-center gap-2"
          >
            {t("products.view_details") || "View Full Details"}
            <ArrowRight size={18} />
          </button>

          {/* Description */}
          {product.body_html && (
            <div className="mt-10">
              <h3 className="font-semibold text-lg text-gray-800 mb-4">
                {t("products.description") || "Description"}
              </h3>
              <div
                className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: product.body_html }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;