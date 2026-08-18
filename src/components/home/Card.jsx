import React from "react";
import {
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import { useLocation } from "react-router-dom";
import { slugifyCode } from "../../utils/slug.js";

const API_URL = import.meta.env.VITE_API_URL;

export default function UpcomingPrograms({ programs = [] }) {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart } = useCart();
  const { t } = useLanguage();
  const location = useLocation();
  const isProgramDetailPage = location.pathname.startsWith("/programs/");

  // Filter only programs that have valid price > 0
  const paidPrograms = programs.filter(program => {
    const price = program.startingPrice || 
                 (program.pricingOptions?.[0]?.prices?.[0]?.discountedAmount) || 0;
    return Number(price) > 0;
  });

  const displayedPrograms = paidPrograms.slice(0, 3);

  const toggleCart = (program) => {
    const cartId = program._id || program.id;
    if (!cartId) return;

    const isInCart = cart.find((i) => i.id === cartId);
    if (isInCart) {
      removeFromCart(cartId);
      return;
    }

    // Get price safely
    let finalPrice = program.startingPrice;
    let originalPrice = program.originalPrice || finalPrice;

    // Fallback if backend not updated yet
    if (!finalPrice && program.pricingOptions?.length > 0) {
      const opt = program.pricingOptions[0];
      const pr = opt.prices?.[0];
      finalPrice = pr?.discountedAmount || pr?.amount || 0;
      originalPrice = pr?.amount || finalPrice;
    }

    const programSlug = program.slug || 
      (program.code ? slugifyCode(program.code) : `program-${cartId}`);

    addToCart({
      id: cartId,
      title: program.name || program.title || "Program",
      price: Number(finalPrice),
      originalPrice: Number(originalPrice),
      image: program.thumbnail ? `${API_URL}${program.thumbnail}` : "/placeholder.jpg",
      slug: programSlug,
      startDate: program.startDate,
      type: "program",
    });
  };

  if (paidPrograms.length === 0) {
    return (
      <section className="bg-linear-to-b from-white to-green-50 pt-12 md:pt-14 lg:pt-20 px-4">
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">{t("common.no_paid_courses_available_at_the_moment") || "No paid courses available at the moment."}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-linear-to-b from-white to-green-50 pt-12 md:pt-14 lg:pt-20 pb-16 px-4">
      <div className="max-w-7xl mx-auto mb-10 text-center">
        <h2 className="text-3xl md:text-5xl font-bold text-green-900 leading-tight mb-3">
          {isProgramDetailPage
            ? t("home.workshops.you_may_also_like_this") || "Related courses you may like"
            : t("home.workshops.title") || "Upcoming courses"}
        </h2>
        <p className="text-gray-700 text-base lg:text-lg">
          {isProgramDetailPage
            ? t("home.workshops.you_may_also_like_this_dis") || "Explore more courses related to your interests"
            : t("home.workshops.subtitle") || "Join our transformative wellness journeys"}
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        {displayedPrograms.map((program, index) => {
          const cartId = program._id || program.id;
          const isInCart = cart.find((i) => i.id === cartId);

          let finalPrice = program.startingPrice || 0;
          let originalPrice = program.originalPrice || finalPrice;
          let hasDiscount = originalPrice > finalPrice && finalPrice > 0;

          // Fallback if backend not updated
          if (!finalPrice && program.pricingOptions?.[0]?.prices?.[0]) {
            const pr = program.pricingOptions[0].prices[0];
            finalPrice = pr.discountedAmount || pr.amount || 0;
            originalPrice = pr.amount || finalPrice;
            hasDiscount = originalPrice > finalPrice && finalPrice > 0;
          }

          const programSlug = program.slug || 
            (program.code ? slugifyCode(program.code) : `program-${cartId}`);

          return (
            <div
              key={cartId}
              onClick={() => navigate(`/programs/${programSlug}`)}
              className="bg-white rounded-3xl overflow-hidden border-2 border-green-100 hover:shadow-2xl transition-all cursor-pointer group"
              style={{
                opacity: 0,
                transform: "translateY(50px)",
                animation: `fadeInUp 0.6s ease-out ${index * 0.15}s forwards`,
              }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={program.thumbnail ? `${API_URL}${program.thumbnail}` : "/placeholder.jpg"}
                  alt={program.name}
                  className="h-56 w-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </div>

              <div className="p-6">
                <h3 className="text-2xl font-bold text-green-900 mb-3 line-clamp-2">
                  {program.name}
                </h3>

                <p className="text-gray-700 mb-4 line-clamp-3">
                  {program.description}
                </p>

             {/* Price Section - Save Amount Style (Exactly like your design) */}
{finalPrice > 0 && (
    <div className="mt-auto py-4 gap-4 border-t border-gray-100 flex items-center justify-between">
      <div className="font-bold text-xl lg:text-2xl text-green-900 whitespace-nowrap">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg font-bold text-green-900">
              ₹{Number(finalPrice).toLocaleString("en-IN")}
            </span>

            {hasDiscount && originalPrice > finalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ₹{Number(originalPrice).toLocaleString("en-IN")}
              </span>
            )}

            {hasDiscount && originalPrice > finalPrice && (
              <span className="inline-block mt-1 text-xs px-2 py-1 text-green-900 bg-green-50 rounded">
                {t("home.products.save") || "Save"}{(originalPrice - finalPrice).toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )}
                <div className="flex gap-3">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleCart(program); }}
                    disabled={isInCart}
                    className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                      isInCart 
                        ? "bg-green-100 text-green-900" 
                        : "bg-green-50 hover:bg-green-100 border border-green-200"
                    }`}
                  >
                    {isInCart ? t("home.workshops.added") ||"✓ Added" : t("home.workshops.add_to_cart")||"Add to Cart"}
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/programs/${programSlug}`); }}
                    className="flex-1 bg-green-900 text-white py-3 rounded-xl text-sm font-medium hover:bg-green-800"
                  >
                   {t("home.workshops.buy_now") || "Buy Now"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {paidPrograms.length > 3 && (
        <div className="text-center">
          <button
            onClick={() => navigate("/programs")}
            className="inline-flex items-center gap-2 px-8 py-3 bg-green-900 text-white rounded-lg hover:bg-green-800"
          >
            {t("home.workshops.view_all_courses") ||"View All Courses"} <ArrowRight size={20} />
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
}
