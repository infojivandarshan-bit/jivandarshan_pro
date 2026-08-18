import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Heart,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay, Navigation } from "swiper/modules";
import { motion } from "framer-motion";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import { CheckCircle2, ShoppingCart } from "lucide-react";
import { slugifyTitle } from "../../utils/slug";
import AuthModal from "../common/AuthModal";

const MotionDiv = motion.div;
const MotionImg = motion.img;

const ProductSection = ({ products = [] }) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const getText = (obj, fallback = "") => {
    if (!obj) return fallback;
    return obj[language] || obj.en || obj.hi || obj.gu || fallback;
  };


  if (!products.length) return null;

  const handleToggleWishlist = async (e, productId) => {
    e.stopPropagation();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    await toggleWishlist(productId);
  };

  const toggleCart = (book) => {
    const cartId = book.id;

    const isInCart = cart.find((i) => i.id === cartId);

    if (isInCart) {
      removeFromCart(cartId);
    } else {
      const variant = book.variants?.[0] || {};

      addToCart({
        id: cartId,
        title: book.title,
        price: Number(variant.price || 0),
        image: book.image || "/placeholder-book.jpg",
        type: "book",
      });
    }
  };





  const hasDiscount = (variant) =>
    variant?.compare_at_price &&
    parseFloat(variant.compare_at_price) > parseFloat(variant.price || 0);

  const getDiscountPercent = (variant) =>
    variant?.compare_at_price && variant?.price
      ? Math.round(
        ((parseFloat(variant.compare_at_price) - parseFloat(variant.price)) /
          parseFloat(variant.compare_at_price)) *
        100,
      )
      : 0;

  return (
    <section className="bg-linear-to-b from-white to-green-50 pt-6 md:py-16 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <MotionDiv
          className="flex items-center justify-center mb-6 md:mb-8 lg:mb-10"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-green-900 text-center">
            {t("home.products.title")}
          </h2>
        </MotionDiv>

        <Swiper
          modules={[Pagination, Autoplay, Navigation]}
          spaceBetween={30}
          slidesPerView={1}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          navigation={{
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
          }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="pb-10 relative"
        >
          {products.map((product, index) => {
            const variant = product.variants?.[0] || {};
            const avgRating = product.reviewStats?.averageRating || 0;
            const reviewCount = product.reviewStats?.count || 0;
            const fullStars = Math.floor(avgRating);
            const title = getText(product.titles, product.title);
            const description = getText(product.descriptions, product.body_html)
              ?.replace(/<[^>]+>/g, "") || "Premium quality product";
            const isInCart = cart.find((i) => i.id === product.id);
            const slug = product.handle || slugifyTitle(title);

            return (
              <SwiperSlide key={product.id || index}>
                <MotionDiv
                  className="cursor-pointer rounded-2xl mb-10 shadow-sm overflow-hidden border border-gray-100 hover:shadow-xl transition duration-300 bg-white"
                  onClick={() => navigate(`/products/${slug}`, {
                    state: { productId: product.id }
                  })}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  {/* Image */}
                  <div className="w-full h-80 overflow-hidden relative">
                    {hasDiscount(variant) && (
                      <span className="absolute right-3 top-3 z-10 bg-green-900 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        {getDiscountPercent(variant)} {t("home.books.off")}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, product.id)}
                      className={`absolute left-3 top-3 z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${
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

                    <MotionImg
                      src={product.images?.[0]?.src || "/placeholder.jpg"}
                      alt={title}
                      className="h-full w-full object-cover"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>

                  {/* Content */}
                  <div className="p-5 flex flex-col h-[250px]">
                    {/* Title */}
                    <h3 className="text-green-900 font-semibold mb-2 line-clamp-1">
                      {title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-500 text-sm mb-3 line-clamp-2">
                     {description}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={
                            i < fullStars
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }
                        />
                      ))}
                      {reviewCount > 0 ? (
                        <span className="text-xs text-gray-400 ml-1.5 font-medium">
                          {avgRating.toFixed(1)} ({reviewCount}{" "}
                          {reviewCount === 1 ? "review" : "reviews"})
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 ml-1.5 font-medium">
                          {t("home.products.no_reviews")}
                        </span>
                      )}
                    </div>

                    <div className="flex-1" />

                    {/* Price + Save */}
                    <div className="border-t border-gray-100 space-y-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-semibold text-green-900">
                          ₹{variant.price || "N/A"}
                        </span>

                        {hasDiscount(variant) && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{variant.compare_at_price}
                          </span>
                        )}

                        {/* Save amount (reserved space) */}
                        <div className="min-h-[24px] mt-1">
                          {hasDiscount(variant) && (
                            <span className="inline-block text-xs px-2 py-1 text-green-900 bg-green-50 rounded">
                              {t("home.products.save")} ₹
                              {(
                                parseFloat(variant.compare_at_price) -
                                parseFloat(variant.price)
                              ).toFixed(0)}
                            </span>
                          )}
                        </div>
                      </div>

                    </div>
                    {/* <button
                      onClick={() => navigate(`/products/${product.id}`)}
                      className="mt-3 w-full flex items-center justify-center gap-2 bg-green-900 text-white py-2.5 rounded-lg hover:bg-green-800 transition-colors font-medium text-sm"
                    >
                      {t("home.products.view_details")}
                      <ArrowRight size={16} />
                    </button> */}

                    <div className="flex gap-3 mt-3">
                      {/* Add to Cart */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCart(product);
                        }}
                        disabled={isInCart}
                        className={`w-1/2 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition
                          ${isInCart
                            ? "bg-green-100 text-green-900 cursor-default"
                            : "bg-green-50 text-green-900 hover:bg-green-100"
                          }`}
                      >
                        {isInCart ? (
                          <>
                            <CheckCircle2 size={16} />
                            {t("home.workshops.added") || "Added"}
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={16} />
                            {t("home.workshops.add_to_cart") || "Add to Cart"}
                          </>
                        )}
                      </button>

                      {/* View Details */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/products/${slug}`, {
                            state: { productId: product.id }
                          });
                        }}
                        className="w-1/2 flex items-center justify-center gap-2 bg-green-900 text-white py-2.5 rounded-lg hover:bg-green-800 transition font-medium text-sm"
                      >
                        {t("home.books.view_details")}
                      </button>
                    </div>

                  </div>
                </MotionDiv>
              </SwiperSlide>
            );
          })}

          {/* Navigation buttons */}
          <div className="swiper-button-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow cursor-pointer">
            <ChevronLeft className="w-5 h-5 text-green-900" />
          </div>
          <div className="swiper-button-next absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow cursor-pointer">
            <ChevronRight className="w-5 h-5 text-green-900" />
          </div>
        </Swiper>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialView="login"
      />
    </section>
  );
};

export default ProductSection;
