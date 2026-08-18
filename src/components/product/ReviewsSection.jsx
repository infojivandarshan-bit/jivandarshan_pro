// src/components/ReviewsSection.jsx
import React, { useState, useEffect } from "react";
import { Star, Check, Loader, LogIn } from "lucide-react";
import axios from "axios";
import AuthModal from "../../components/common/AuthModal";
import { useLanguage } from "../../context/LanguageContext";
const ReviewsSection = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ count: 0, averageRating: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { t } = useLanguage();


  // Form states
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Sync login state with localStorage (cross-tab support)
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };

    checkLoginStatus(); // Initial check

    window.addEventListener("storage", checkLoginStatus);
    window.addEventListener("authChange", checkLoginStatus);

    return () => {
      window.removeEventListener("storage", checkLoginStatus);
      window.removeEventListener("authChange", checkLoginStatus);
    };
  }, []);
  useEffect(() => {
  if (isLoggedIn && showAuthModal) {
    setShowAuthModal(false);
    setShowReviewForm(true);
  }
}, [isLoggedIn]);


  // Fetch approved reviews
  const fetchReviews = async () => {
    if (!productId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/site/reviews/${productId}`
      );

      const fetchedReviews = response.data.data || response.data.reviews || [];
      setReviews(fetchedReviews);

      if (fetchedReviews.length > 0) {
        const totalRating = fetchedReviews.reduce((sum, r) => sum + r.rating, 0);
        const avg = totalRating / fetchedReviews.length;
        setReviewStats({
          count: fetchedReviews.length,
          averageRating: avg,
        });
      } else {
        setReviewStats({ count: 0, averageRating: 0 });
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError("Failed to load reviews. Please try again later.");
      setReviewStats({ count: 0, averageRating: 0 });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchReviews();
  }, [productId]);

  // Calculate rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length;
    const percentage =
      reviewStats.count > 0 ? Math.round((count / reviewStats.count) * 100) : 0;
    return { stars: star, count, percentage };
  });

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (rating === 0) {
      setSubmitError("Please select a rating.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setSubmitError("Session expired. Please log in again.");
      return;
    }

    try {
      setSubmitting(true);

      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/site/reviews`,
        {
          productId: productId.toString(),
          rating,
          comment: reviewText.trim(),
          title: title.trim() || null,
          type: "product",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setSubmitSuccess(true);
      fetchReviews();
      setTimeout(() => {
        setShowReviewForm(false);
        setSubmitSuccess(false);
        setRating(0);
        setTitle("");
        setReviewText("");
      }, 2500);
    } catch (err) {
      console.error("Error submitting review:", err);
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to submit review. Please try again.";
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (ratingValue, size = 40, interactive = false) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={size}
        fill={i < ratingValue ? "#16a34a" : "none"}
        stroke={i < ratingValue ? "#16a34a" : "#9ca3af"}
        className={interactive ? "transition-all cursor-pointer hover:scale-110" : ""}
      />
    ));
  };

  if (loading) {
    return (
      <section className="bg-white pt-16 border-t-2 border-gray-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Loader className="w-10 h-10 text-green-700 animate-spin mx-auto" />
          <p className="text-gray-600 mt-4">{t("reviews.form") ? t("reviews.title") + "..." : "Loading reviews..."}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="bg-white pt-16 border-t-2 border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
            {t("reviews.title") || "Customer Reviews"}
          </h2>

          {/* Rating Summary & Distribution */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-12 mb-16">
            {/* Left: Average Rating */}
            <div className="text-center">
              <div className="flex justify-center mb-3">
                {renderStars(Math.round(reviewStats.averageRating || 0))}
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-1">
                {reviewStats.averageRating > 0
                  ? reviewStats.averageRating.toFixed(1)
                  : "0.0"}{" "}
                out of 5
              </p>
              <p className="text-gray-600 flex items-center justify-center gap-2">
                {t("reviews.based_on") || "Based on"} {reviewStats.count}{" "}
                {reviewStats.count === 1 ? t("reviews.review") : t("reviews.reviews") || "reviews"}
                {reviewStats.count > 0 && (
                  <Check size={18} className="text-green-600" />
                )}
              </p>
            </div>

            {/* Center: Rating Bars - Subtle & Clean Update */}
            <div className="space-y-3 max-w-md mx-auto">

              {ratingDistribution.map((item) => (
                <div key={item.stars} className="flex items-center gap-5">
                  {/* Stars Label */}
                  <div className="w-24 flex items-center justify-end">
                    <span className="text-sm text-gray-600 mr-2">{item.stars}</span>
                    <div className="flex">
                      {Array.from({ length: 5 }, (_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${i < item.stars ? "text-green-700" : "text-gray-300"
                            }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.953a1 1 0 00.95.69h4.163c.969 0 1.371 1.24.588 1.81l-3.357 2.44a1 1 0 00-.364 1.118l1.287 3.953c.3.921-.755 1.688-1.539 1.118l-3.357-2.44a1 1 0 00-1.175 0l-3.357 2.44c-.784.57-1.838-.197-1.539-1.118l1.287-3.953a1 1 0 00-.364-1.118L2.316 9.38c-.784-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.286-3.953z" />
                        </svg>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar - Subtle */}
                  <div className="flex-1 bg-gray-200 rounded-full h-5 overflow-hidden">
                    <div
                      className="bg-teal-600 h-full rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  {/* Review Count */}
                  <div className="w-12 text-right">
                    <span className="text-sm text-gray-700 font-medium">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Write Review Button */}
            <div>
              <button
                onClick={() => {
                    if (!isLoggedIn) {
                      setShowAuthModal(true);
                      return;
                    }
                    setShowReviewForm(true);
                          }}

                className="bg-green-700 text-white px-8 py-4 rounded-full font-semibold hover:bg-green-800 transition shadow-lg text-lg flex items-center gap-3"
              >
                {reviewStats.count === 0
                  ? t("reviews.be_first") || "Be the first to review!"
                  : t("reviews.write_review") || "Write a review"}
                {!isLoggedIn && <LogIn size={20} />}
              </button>
            </div>
          </div>

          {/* Reviews List or Empty State */}
          {error ? (
            <div className="text-center py-12 text-red-600">{error}</div>
          ) : reviewStats.count === 0 ? (
            <div className="text-center py-12">
              <p className="text-2xl text-gray-600 mb-4">{t("reviews.no_reviews") || "No reviews yet"}</p>
              <p className="text-lg text-gray-500">
                {t("reviews.form.be_first_to_share") || "Be the first to share your experience with this product!"}
              </p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <div
                  key={review._id} // ← Fixed: was review.id → now review._id
                  className="bg-gray-50 rounded-xl p-6 shadow-sm border border-gray-100 mb-5"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex">{renderStars(review.rating, 20)}</div>
                    <span className="font-semibold text-gray-900">
                      {review.customerName || "Anonymous"}
                    </span>
                  </div>
                  {review.title && (
                    <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                  )}
                  <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                  <p className="text-sm text-gray-500 mt-4">
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Review Form Modal */}
      {showReviewForm && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setShowReviewForm(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              {t("reviews.form.title") || "Write a Review"}
            </h3>

            {submitSuccess && (
              <div className="mb-6 p-4 bg-green-100 border border-green-300 rounded-lg text-green-800 text-center font-medium">
                {t("reviews.form.success") || "Thank you! Your review has been submitted and is awaiting approval."}
              </div>
            )}

            {submitError && (
              <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-lg text-red-800">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-6">
              {/* Rating */}
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-3">
                  {t("reviews.form.rating") || "Your Rating"} <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  {[...Array(5)].map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRating(i + 1)}
                      onMouseEnter={() => setHoverRating(i + 1)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star
                        size={44}
                        fill={i < (hoverRating || rating) ? "#16a34a" : "none"}
                        stroke={i < (hoverRating || rating) ? "#16a34a" : "#9ca3af"}
                        className="transition-all hover:scale-110"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">
                  {t("reviews.form.review_title") || "Review Title (Optional)"}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent"
                  placeholder={t("reviews.form.review_title_placeholder") || "e.g. Life-changing detox!"}
                />
              </div>

              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">
                  {t("reviews.form.your_review") || "Your Review"} <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={6}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-600 focus:border-transparent resize-none"
                  placeholder={t("reviews.form.review_placeholder") || "Share your honest experience..."}
                />
              </div>

              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-6 py-3 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition"
                  disabled={submitting}
                >
                  {t("reviews.form.cancel") || "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting || rating === 0}
                  className="px-8 py-3 bg-green-700 text-white font-semibold rounded-lg hover:bg-green-800 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {submitting && <Loader className="w-5 h-5 animate-spin" />}
                  {submitting ? t("reviews.form.submitting") || "Submitting..." : t("reviews.form.submit") || "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AuthModal
  isOpen={showAuthModal}
  onClose={() => setShowAuthModal(false)}
  initialView="login"
/>

    </>
  );
};

export default ReviewsSection;