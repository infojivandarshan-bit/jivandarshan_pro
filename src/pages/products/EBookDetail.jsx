import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { 
  BookOpen, Clock, FileText, ChevronRight,
  User, Calendar, IndianRupee, Tag, Loader2, CheckCircle2, 
  AlertCircle, Lock, X 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from '../../components/common/AuthModal';
import KindlePdfReader from '../../components/lms/KindlePdfReader';

const EBookDetail = () => {
  const { slug } = useParams();           
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const returnTo = location.state?.returnTo || "/products?type=books&format=ebook";

  const [ebook, setEbook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Enrollment States
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [mediaModal, setMediaModal] = useState({
    open: false,
    url: "",
    title: "",
    storageScope: null,
    allowedPages: null,
    previewMessage: "",
  });
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "+91 ",
  });

  const getLocalized = (obj, fallback = "—") => {
    if (!obj) return fallback;
    if (typeof obj === 'string') return obj;

    if (typeof obj === 'object' && obj !== null) {
      return obj[language] || 
             obj.en || 
             obj.hi || 
             obj.gu || 
             Object.values(obj).find(v => typeof v === 'string' && v.trim().length > 1) || 
             fallback;
    }
    return String(obj);
  };

  const getToken = () => localStorage.getItem('token') || localStorage.getItem('authToken');

  const getHeaders = () => ({
    'Authorization': getToken() ? `Bearer ${getToken()}` : '',
    'Content-Type': 'application/json',
    'Accept-Language': language,
  });

  // Fetch E-Book by Slug
  useEffect(() => {
    const fetchEBook = async () => {
      if (!slug) {
        setError("No ebook slug provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = await api.get(`/site/ebooks/${slug}`, { headers: getHeaders() });
        const ebookData = res.data.data || res.data;
        setEbook(ebookData);
      } catch (err) {
        console.error("E-Book fetch error:", err);
        setError("Failed to load E-Book details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEBook();
  }, [slug, language]);

  // Check Enrollment Status
  useEffect(() => {
    const checkEnrollmentStatus = async () => {
      if (!user || !ebook?._id) {
        setIsEnrolled(false);
        setCheckingEnrollment(false);
        return;
      }

      try {
        const res = await api.get('/site/enrollments/my-enrollments', { headers: getHeaders() });
        const myEnrollments = res.data.data || [];

        const found = myEnrollments.find(item =>
          ((item.item?._id && String(item.item._id) === String(ebook._id)) || item.item?.slug === slug) &&
          item.status === 'active'
        );

        setIsEnrolled(!!found);
      } catch (err) {
        console.error("Enrollment check failed", err);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    checkEnrollmentStatus();
  }, [ebook?._id, slug, user]);

  // Auto-fill form
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "+91 ",
      });
    }
  }, [user]);

  const handleEnrollClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setShowEnrollModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (serverErrors[name]) {
      setServerErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const loadCashfree = async () => {
    if (window.Cashfree) return window.Cashfree;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.onload = () => resolve(window.Cashfree);
      script.onerror = () => resolve(null);
      document.body.appendChild(script);
    });
  };

  // Safe Enrollment Submit
  const handleEnrollmentSubmit = async (e) => {
    e.preventDefault();
    if (!ebook) return;

    const clientErrors = {};
    const trimmedFirstName = String(formData.firstName || "").trim();
    const trimmedEmail = String(formData.email || "").trim();
    const rawPhone = String(formData.phone || "").trim();
    const phoneDigits = rawPhone.replace(/\D/g, "");
    const localPhoneDigits = phoneDigits.startsWith("91") ? phoneDigits.slice(2) : phoneDigits;

    if (!trimmedFirstName) clientErrors.firstName = "First name is required";
    if (!trimmedEmail) clientErrors.email = "Email is required";
    if (!rawPhone || localPhoneDigits.length < 10) {
      clientErrors.phone = "Phone number is required";
    }

    if (Object.keys(clientErrors).length > 0) {
      setServerErrors(clientErrors);
      toast.error("Please fill required fields");
      return;
    }

    setIsProcessing(true);
    setServerErrors({});

    try {
      let finalTitle = getLocalized(ebook.title, "Untitled E-Book");
      const finalPrice = Number(ebook.price) || 0;
      const customerInfo = {
        firstName: String(formData.firstName || "").trim(),
        lastName: String(formData.lastName || "").trim(),
        email: String(formData.email || "").trim(),
        phone: String(formData.phone || "").trim(),
      };

      const payload = {
        itemId: String(ebook._id),
        itemType: "ebook",
        title: finalTitle,
        price: finalPrice,
        customerInfo,
        note: `E-Book Purchase: ${finalTitle}`
      };

      if (finalPrice > 0) {
        const response = await api.post('/site/shopify/draft-orders', {
          ...payload,
          initiateCashfree: true,
        }, {
          headers: getHeaders()
        });

        if (!response.data?.success) {
          toast.error(response.data?.message || "Failed to initiate payment");
          return;
        }

        const { paymentSessionId, cashfreeOrderId, draftOrderId, enrollmentId } = response.data;
        if (!paymentSessionId) {
          toast.error(response.data?.message || "Payment session id is missing.");
          return;
        }

        const CashfreeInit = await loadCashfree();
        if (!CashfreeInit) {
          toast.error("Failed to load Cashfree SDK");
          return;
        }

        const cashfree = CashfreeInit({
          mode: "sandbox",
        });

        await cashfree.checkout({
          paymentSessionId,
          redirectTarget: "_modal",
        }).then(async (result) => {
          if (result.error) {
            toast.error(result.error.message || "Payment Failed");
            return;
          }

          if (result.paymentDetails) {
            const verifyRes = await api.post('/site/shopify/cashfree/verify', {
              order_id: cashfreeOrderId,
              draftOrderId,
            }, {
              headers: getHeaders()
            });

            if (verifyRes.data?.success) {
              const successOrder = {
                ...verifyRes.data,
                success: true,
                total_amount: finalPrice,
                paymentMethod: "online",
                itemType: "ebook",
                orderType: "ebook",
                title: finalTitle,
                ebookSlug: slug,
                enrollmentId,
              };

              setIsSuccess(true);
              setIsEnrolled(true);
              setShowEnrollModal(false);
              toast.success("Payment successful! E-Book purchased.");
              try {
                localStorage.setItem("last_checkout_success", JSON.stringify(successOrder));
              } catch {}
              navigate("/checkout-success", {
                state: {
                  order: successOrder,
                },
              });
            } else {
              toast.error("Payment verification failed");
            }
          }
        });

        return;
      }

      const response = await api.post('/site/shopify/draft-orders', payload, { 
        headers: getHeaders() 
      });

      if (response.data?.success) {
        setIsSuccess(true);
        setIsEnrolled(true);
        setShowEnrollModal(false);
        toast.success("Purchase successful!");
        setTimeout(() => {
          window.location.reload();
        }, 800);
      } else {
        toast.error(response.data?.message || "Purchase failed");
      }
    } catch (err) {
      console.error("Purchase Error:", err);
      if (err.response?.data?.errors) {
        setServerErrors(err.response.data.errors);
      }
      toast.error(err.response?.data?.message || "Failed to purchase. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getPdfUrl = () => {
    if (!ebook?.pdfLibraryId) return null;
    if (ebook.pdfLibraryId.fileUrl) return ebook.pdfLibraryId.fileUrl;
    if (ebook.pdfLibraryId.languages && ebook.pdfLibraryId.languages.length > 0) {
      const langMatch = ebook.pdfLibraryId.languages.find(l => l.lang === language);
      return langMatch ? langMatch.url : ebook.pdfLibraryId.languages[0].url;
    }
    return null;
  };

  const handleReadEBook = (hasAccessOverride = isEnrolled) => {
    const rawPdfUrl = getPdfUrl();
    if (!rawPdfUrl) {
      toast.error("PDF is not available for this E-Book.");
      return;
    }

    const token = getToken();
    const pdfUrl = token 
      ? `${import.meta.env.VITE_API_URL}${rawPdfUrl}?token=${token}`
      : `${import.meta.env.VITE_API_URL}${rawPdfUrl}`;

    setMediaModal({
      open: true,
      url: pdfUrl,
      title: `${getLocalized(ebook.title)} - ${!hasAccessOverride ? "Preview PDF" : "View PDF"}`,
      storageScope: `ebook:${ebook._id}`,
      allowedPages: !hasAccessOverride ? [1, 2, "last"] : null,
      previewMessage: !hasAccessOverride
        ? user
          ? "Enroll to unlock full PDF (only first, second & last page are available)."
          : "Login & enroll to unlock full PDF (only first, second & last page are available)."
        : "",
    });
  };

  if (loading || checkingEnrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (error || !ebook) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Oops!</h2>
          <p className="text-gray-600">{error || "E-Book not found"}</p>
          <Link 
            to={returnTo} 
            className="mt-6 inline-block px-6 py-3 bg-green-900 text-white rounded-xl font-medium hover:bg-green-800"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const isFreeEbook = Number(ebook.price) <= 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6 text-sm text-gray-500">
          <Link to={returnTo} className="hover:text-green-700">Products</Link>
          <ChevronRight className="mx-2 h-4 w-4 mt-0.5" />
          <span className="text-gray-900 font-medium truncate">
            {getLocalized(ebook.title)}
          </span>
        </nav>

        {/* E-Book Header */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="md:flex">
            {/* Thumbnail */}
            <div className="md:w-1/3 bg-gray-100 flex items-center justify-center p-8">
              {ebook.pdfLibraryId?.thumbnail ? (
                <img
                  src={`${import.meta.env.VITE_API_URL}/${ebook.pdfLibraryId.thumbnail.replace(/^\/+/, '')}`}
                  alt={getLocalized(ebook.title)}
                  className="w-full max-w-xs object-cover rounded-lg shadow-md"
                  onError={(e) => { e.target.src = "/placeholder-book.png"; }}
                />
              ) : (
                <BookOpen size={100} className="text-gray-300" />
              )}
            </div>

            {/* Info */}
            <div className="p-8 md:p-10 flex-1">
              <div className="flex flex-wrap gap-3 mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
                  <Tag size={14} className="mr-1" />
                  E-Book
                </span>
                {isEnrolled && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                    <CheckCircle2 size={14} className="mr-1" /> Purchased
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 leading-tight">
                {getLocalized(ebook.title, "Untitled E-Book")}
              </h1>

              <p className="text-xl text-gray-600 mb-6 font-medium">
                By {ebook.author || "Unknown"}
              </p>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="flex items-center">
                  <IndianRupee size={20} className="text-green-700 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Price</p>
                    <p className="font-bold text-lg">
                      {isFreeEbook ? "Free" : `₹${ebook.price}`}
                    </p>
                  </div>
                </div>

                {ebook.duration && (
                  <div className="flex items-center">
                    <Clock size={20} className="text-green-700 mr-3" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold">Duration</p>
                      <p className="font-bold">
                        {ebook.duration}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4">
                {!isEnrolled ? (
                  <>
                    <button
                      onClick={handleEnrollClick}
                      className="w-full py-4 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold text-lg transition shadow-lg flex items-center justify-center gap-2"
                    >
                      <BookOpen size={20} />
                      Buy E-Book
                    </button>
                    
                    {getPdfUrl() && (
                      <button
                        onClick={() => handleReadEBook(false)}
                        className="w-full py-4 bg-white border-2 border-green-900 text-green-900 hover:bg-green-50 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-2"
                      >
                        <FileText size={20} />
                        Preview E-Book
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => handleReadEBook(true)}
                    className="w-full py-4 bg-green-700 hover:bg-green-600 text-white rounded-2xl font-bold text-lg transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <BookOpen size={20} />
                    Read E-Book
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-black mb-6 text-gray-900">About This E-Book</h2>
              <div className="prose max-w-none text-gray-700 leading-relaxed">
                {getLocalized(ebook.description, "No description available.")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false);
          setShowEnrollModal(true);
        }}
        redirectUrl={window.location.pathname}
      />

      {/* Enrollment Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Complete Purchase</h3>
              <button 
                onClick={() => setShowEnrollModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
                disabled={isProcessing}
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 p-4 bg-green-50 rounded-xl flex items-center justify-between border border-green-100">
                <div>
                  <h4 className="font-bold text-green-900">{getLocalized(ebook.title)}</h4>
                  <p className="text-sm text-green-700">{isFreeEbook ? "Free Enrollment" : `₹${ebook.price}`}</p>
                </div>
                <BookOpen className="text-green-700/30 w-8 h-8" />
              </div>

              <form onSubmit={handleEnrollmentSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-900 outline-none"
                    />
                    {serverErrors.firstName && <p className="text-xs text-red-500 mt-1">{serverErrors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-900 outline-none"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-900 outline-none"
                  />
                  {serverErrors.email && <p className="text-xs text-red-500 mt-1">{serverErrors.email}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-900 outline-none"
                  />
                  {serverErrors.phone && <p className="text-xs text-red-500 mt-1">{serverErrors.phone}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full mt-6 py-3 bg-green-900 hover:bg-green-800 text-white rounded-xl font-bold transition flex justify-center items-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      {isFreeEbook ? "Confirm Enrollment" : "Proceed to Payment"}
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Media Modal for Kindle PDF Reader */}
      <AnimatePresence>
        {mediaModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="w-full h-full md:w-[90vw] md:h-[90vh] bg-[#1a1a1a] md:rounded-2xl overflow-hidden flex flex-col shadow-2xl border border-gray-800"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-black/50 border-b border-gray-800 text-white backdrop-blur-md">
                <h3 className="text-lg font-bold truncate pr-4">{mediaModal.title}</h3>
                <button 
                  onClick={() => {
                    setMediaModal({
                      open: false,
                      url: "",
                      title: "",
                      storageScope: null,
                      allowedPages: null,
                      previewMessage: "",
                    });
                  }}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* PDF Content */}
              <div className="flex-1 overflow-hidden bg-white">
                <KindlePdfReader
                  url={mediaModal.url}
                  token={getToken()}
                  title={mediaModal.title || "PDF"}
                  userKey={user?._id || user?.email || null}
                  storageScope={mediaModal.storageScope}
                  allowedPages={mediaModal.allowedPages}
                  previewMessage={mediaModal.previewMessage}
                  unlockLabel={isEnrolled ? "Read full" : user ? "Buy E-Book" : "Login to Buy"}
                  onRequestUnlock={() => {
                    if (isEnrolled) {
                      setMediaModal((prev) => ({
                        ...prev,
                        allowedPages: null,
                        previewMessage: "",
                        title: String(prev?.title || "PDF").replace("Preview PDF", "View PDF"),
                      }));
                      return;
                    }

                    setMediaModal((prev) => ({ ...prev, open: false }));

                    if (!user) {
                      setShowAuthModal(true);
                      return;
                    }
                    setShowEnrollModal(true);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EBookDetail;
