import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  IndianRupee, User, Globe, Clock, Video, 
  Loader, AlertCircle, Check, ArrowLeft, X, 
  CheckCircle, Loader2 
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import { toast } from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL;

const WorkshopDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInCart, setIsInCart] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: "+91 ",
  });

  // Fetch Workshop
  useEffect(() => {
    fetchWorkshop();
  }, [slug]);

  const fetchWorkshop = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/api/v1/site/workshops/${slug}`);
      
      if (!res.ok) throw new Error("Workshop not found");

      const data = await res.json();
      const workshopData = data.workshop || data.data || data;
      
      setWorkshop(workshopData);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load workshop details");
    } finally {
      setLoading(false);
    }
  };

  // Check cart status
  useEffect(() => {
    if (workshop?._id) {
      const inCart = cart.some((item) => item.id === workshop._id);
      setIsInCart(inCart);
    }
  }, [cart, workshop]);

  // Update form when user changes
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  // Price Calculation Logic (Same as UpcomingPrograms)
  const getPriceInfo = () => {
    if (!workshop) return { finalPrice: 0, originalPrice: 0, hasDiscount: false, savings: 0 };

    let finalPrice = Number(workshop.startingPrice || workshop.discountedPrice || workshop.price || 0);
    let originalPrice = Number(workshop.originalPrice || workshop.price || finalPrice);

    // Fallback for pricingOptions array
    if (finalPrice === 0 && workshop.pricingOptions?.[0]?.prices?.[0]) {
      const pr = workshop.pricingOptions[0].prices[0];
      finalPrice = Number(pr.discountedAmount || pr.amount || 0);
      originalPrice = Number(pr.amount || finalPrice);
    }

    const hasDiscount = originalPrice > finalPrice && finalPrice > 0;
    const savings = hasDiscount ? originalPrice - finalPrice : 0;

    return { finalPrice, originalPrice, hasDiscount, savings };
  };

  const { finalPrice, originalPrice, hasDiscount, savings } = getPriceInfo();

  const handleAddToCart = () => {
    if (!workshop) return;

    const cartItem = {
      id: workshop._id,
      title: workshop.title,
      price: finalPrice,
      originalPrice: originalPrice,
      image: workshop.thumbnail ? `${API_URL}${workshop.thumbnail}` : "/placeholder-course.jpg",
      quantity: 1,
      type: "workshop",
      slug: workshop.slug,
      duration: workshop.duration,
      startDate: workshop.startDate,
    };

    addToCart(cartItem);
    setIsInCart(true);
    toast.success("Added to cart successfully!");
  };

  const handleRegisterClick = () => {
    if (!user) {
      toast.error("Please login to enroll in this workshop");
      navigate("/profile", { state: { from: `/workshops/${slug}` } });
      return;
    }
    if (!agreedToTerms) {
      toast.error("Please agree to the Terms & Conditions");
      return;
    }
    setShowEnrollModal(true);
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;
    if (name === "phone") {
      value = "+91 " + value.replace(/\D/g, "").slice(0, 10);
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleEnrollmentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setServerErrors({});

    try {
      const payload = {
        courseId: workshop._id,
        title: workshop.title,
        price: finalPrice,
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
        },
        note: `Workshop Enrollment: ${workshop.title}`
      };

      const res = await api.post("/site/shopify/draft-orders", payload);
      
      if (res.data.success) {
        setIsSuccess(true);
        toast.success("Enrollment request sent successfully!");
      }
    } catch (error) {
      console.error("Enrollment Error:", error);
      if (error.response?.data?.errors) {
        setServerErrors(error.response.data.errors);
      }
      toast.error(error.response?.data?.message || "Failed to send enrollment request");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader className="w-12 h-12 text-green-700 animate-spin" />
      </div>
    );
  }

  if (error || !workshop) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Workshop Not Found</h1>
        <p className="text-gray-600 mb-8">{error || "The requested workshop could not be found."}</p>
        <button
          onClick={() => navigate("/workshops")}
          className="px-8 py-3 bg-green-900 text-white rounded-xl hover:bg-green-800 transition-all"
        >
          Back to Workshops
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>{workshop.title} - Jivan Darshan Workshop</title>
        <meta name="description" content={workshop.description?.slice(0, 160)} />
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 pt-8 pb-16">
        {/* Back Button */}
        <Link 
          to="/workshops" 
          className="inline-flex items-center gap-2 text-green-900 hover:text-green-700 mb-8 font-medium"
        >
          <ArrowLeft size={20} /> Back to Workshops
        </Link>

        {/* Banner Image */}
        <div className="rounded-3xl overflow-hidden shadow-2xl mb-12">
          <img
            src={`${API_URL}${workshop.thumbnail || "/placeholder-course.jpg"}`}
            alt={workshop.title}
            className="w-full h-[380px] md:h-[520px] object-cover"
            onError={(e) => (e.target.src = "https://via.placeholder.com/1200x600?text=Workshop")}
          />
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-10">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-green-900 leading-tight mb-4">
                {workshop.title}
              </h1>
              {workshop.subtitle && (
                <p className="text-xl text-green-700">{workshop.subtitle}</p>
              )}
            </div>

            <p className="text-gray-700 text-lg leading-relaxed">
              {workshop.description}
            </p>

            {/* Workshop Details */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-semibold text-green-900 mb-6">Workshop Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
                {workshop.instructor?.name && (
                  <div className="flex gap-4">
                    <User className="text-green-900 mt-1" size={26} />
                    <div>
                      <p className="font-medium text-gray-900">Instructor</p>
                      <p className="text-gray-600">{workshop.instructor.name}</p>
                    </div>
                  </div>
                )}
                <div className="flex gap-4">
                  <Clock className="text-green-900 mt-1" size={26} />
                  <div>
                    <p className="font-medium text-gray-900">Duration</p>
                    <p className="text-gray-600">{workshop.duration || "N/A"}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Globe className="text-green-900 mt-1" size={26} />
                  <div>
                    <p className="font-medium text-gray-900">Language</p>
                    <p className="text-gray-600">{workshop.language || "English"}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Video className="text-green-900 mt-1" size={26} />
                  <div>
                    <p className="font-medium text-gray-900">Mode</p>
                    <p className="text-gray-600">Online</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Price & Actions */}
          <div className="lg:col-span-4">
            <div className="bg-white sticky top-8 rounded-3xl shadow-lg p-8 border border-gray-100">
              {/* Price Display */}
              <div className="mb-8">
                {finalPrice > 0 ? (
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-4xl font-bold text-green-900">
                      ₹{Number(finalPrice).toLocaleString("en-IN")}
                    </span>
                    {hasDiscount && (
                      <>
                        <span className="text-2xl text-gray-400 line-through">
                          ₹{Number(originalPrice).toLocaleString("en-IN")}
                        </span>
                        <span className="bg-green-100 text-green-700 text-sm font-semibold px-4 py-1 rounded-full">
                          Save ₹{Number(savings).toLocaleString("en-IN")}
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <span className="text-2xl font-semibold text-green-800">
                    As per consultation
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <button
                  onClick={handleAddToCart}
                  disabled={isInCart}
                  className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                    isInCart 
                      ? "bg-green-100 text-green-900 cursor-not-allowed" 
                      : "bg-green-900 text-white hover:bg-green-800"
                  }`}
                >
                  {isInCart ? "✓ Added to Cart" : "Add to Cart"}
                </button>

                <button
                  onClick={handleRegisterClick}
                  disabled={!agreedToTerms}
                  className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                    !agreedToTerms 
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                      : "bg-green-900 text-white hover:bg-green-800"
                  }`}
                >
                  Register Now
                </button>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-3 mt-8">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={() => setAgreedToTerms(!agreedToTerms)}
                  className="w-5 h-5 mt-0.5 accent-green-700 cursor-pointer"
                />
                <p className="text-sm text-gray-600 leading-relaxed">
                  I agree to the{" "}
                  <Link to="/terms" className="text-green-600 underline hover:text-green-800">
                    Terms & Conditions
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enrollment Modal */}
      <AnimatePresence>
        {showEnrollModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowEnrollModal(false)} 
              className="absolute inset-0 bg-black/70 backdrop-blur-sm" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-green-900 text-white">
                <h2 className="text-xl font-bold">Workshop Enrollment</h2>
                <button onClick={() => setShowEnrollModal(false)} className="p-2 hover:bg-white/20 rounded-full transition">
                  <X size={22} />
                </button>
              </div>

              {isSuccess ? (
                <div className="p-12 text-center space-y-6">
                  <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
                  <h3 className="text-2xl font-bold text-gray-900">Enrollment Successful!</h3>
                  <p className="text-gray-600">
                    Thank you for enrolling in <strong>{workshop.title}</strong>.<br />
                    Our team will contact you shortly.
                  </p>
                  <button 
                    onClick={() => setShowEnrollModal(false)} 
                    className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnrollmentSubmit} className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-500">First Name</label>
                      <input
                        required
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-green-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-green-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500">Email</label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500">Phone Number</label>
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:border-green-600"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isProcessing}
                    className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : "Confirm Enrollment"}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WorkshopDetail;