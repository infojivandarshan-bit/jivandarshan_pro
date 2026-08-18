import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { useCart } from "../../context/CartContext";
import { CheckCircle2, ShoppingCart } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { slugifyTitle } from '../../utils/slug';



const BookCart = ({ books = [] }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(4);


  // ─────────────────────────────────────
  // Responsive items per slide
  // ─────────────────────────────────────
  useEffect(() => {
    const updateItemsPerSlide = () => {
      const width = window.innerWidth;
      if (width < 640) return 1;
      if (width < 1024) return 2;
      return 4;
    };

    const handleResize = () => setItemsPerSlide(updateItemsPerSlide());
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);



    if (!books.length) return null;
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + itemsPerSlide) % books.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) =>
      prev - itemsPerSlide < 0
        ? books.length - itemsPerSlide
        : prev - itemsPerSlide,
    );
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

  const getVisibleBooks = () =>
    Array.from(
      { length: itemsPerSlide },
      (_, i) => books[(currentSlide + i) % books.length],
    );

  const gridCols =
    itemsPerSlide === 1
      ? "grid-cols-1"
      : itemsPerSlide === 2
        ? "grid-cols-2"
        : "grid-cols-4";

  return (
    <div className="bg-linear-to-t from-white to-green-50 py-10 px-4 md:py-12 lg:py-16">
      
<Helmet>
  <title>NDS Books | Jivan Darshan | New Diet System by B.V. Chauhan</title>
  <meta
    name="description"
    content="Explore New Diet System (NDS) books by B.V. Chauhan (BV Chouhan). Learn natural diet, raw food diet, plant based nutrition, detox diet plans, healthy lifestyle guidance, cholesterol control naturally and holistic healing through powerful literature."
    data-rh="true"
  />
  <link rel="canonical" href={window.location.origin + "/books"} />
</Helmet>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10 lg:mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-green-900 tracking-tight">
            {t("home.books.title")}
          </h1>
          <p className="text-gray-600 mt-3 text-lg md:text-xl">
            {t("home.books.subtitle")}
          </p>
        </div>

        <div className="relative">
          {/* Navigation buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg hover:bg-white hover:scale-105 transition"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-7 h-7 text-green-900" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-3 rounded-full shadow-lg hover:bg-white hover:scale-105 transition"
            aria-label="Next slide"
          >
            <ChevronRight className="w-7 h-7 text-green-900" />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              className={`grid ${gridCols} gap-6 md:gap-8`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {getVisibleBooks().map((book) => {
                
                const slug = slugifyTitle(book.title);
                const variant = book.variant|| {};
                console.log(variant)
                const price = parseFloat(variant.price || 0);
                const compareAt = parseFloat(variant.compare_at_price || 0);
                const hasDiscount = compareAt > price && compareAt > 0;
                const discountPercent = hasDiscount
                  ? Math.round(((compareAt - price) / compareAt) * 100)
                  : 0;

                const avgRating = book.reviewStats?.averageRating || 0;
                const reviewCount = book.reviewStats?.count || 0;
                const fullStars = Math.floor(avgRating);

                return (
                  <div
                    key={book.id}
                    className="group cursor-pointer bg-white rounded-xl border border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full"
                    onClick={() => {
        navigate(`/products/${slug}`, {
          state: { productId: book.id }
        });
      }}
                  >
                    {/* Image + Badge */}
                    <div className="relative aspect-square overflow-hidden bg-linear-to-br from-gray-50 to-gray-100">
                      <img
                        src={book.image|| "/placeholder-book.jpg"}
                        alt={book.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />

                      {hasDiscount && (
                        <div className="absolute top-3 right-3 bg-green-900 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                          {discountPercent} {t("home.books.off")}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="text-base font-medium text-gray-900 line-clamp-2 group-hover:text-green-900 transition-colors leading-snug mb-2 min-h-[2.8rem]">
                        {book.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-500 text-sm mb-2 line-clamp-2">
                        {book.body_html
                          ? book.body_html.replace(/<[^>]+>/g, "")
                          : "Premium quality product"}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < fullStars
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                        {reviewCount > 0 ? (
                          <span className="text-xs text-gray-500 ml-2 font-medium">
                            {avgRating.toFixed(1)} ({reviewCount})
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 ml-2">
                            {t("home.books.no_reviews")}
                          </span>
                        )}
                      </div>

                      <div className="flex-1" />

                      {/* Price + Button */}
                      <div className="pt-3 border-t border-gray-100 space-y-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-semibold text-green-900">
                            ₹{price.toFixed(0)}
                          </span>
                          {hasDiscount && (
                            <span className="text-sm text-gray-400 line-through">
                              ₹{compareAt.toFixed(0)}
                            </span>
                          )}
                          {/* Save amount (reserved space) */}
                          <div className="min-h-[24px] mt-1">
                            {hasDiscount && (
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

                        <div className="flex gap-3">
                          {/* Add to Cart */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCart(book);
                            }}
                            disabled={cart.find((i) => i.id === book.id)}
                            className={`w-1/2 flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition
      ${cart.find((i) => i.id === book.id)
                                ? "bg-green-100 text-green-900 cursor-default"
                                : "bg-green-50 text-green-900 hover:bg-green-100"
                              }`}
                          >
                            {cart.find((i) => i.id === book.id) ? (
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
                state: { productId: book.id }
              });
            }}
                            className="w-1/2 flex items-center justify-center gap-2 bg-green-900 text-white py-2.5 rounded-lg hover:bg-green-800 transition font-medium text-sm"
                          >
                            {t("home.books.view_details")}
                            {/* <ArrowRight size={16} /> */}
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default BookCart;
