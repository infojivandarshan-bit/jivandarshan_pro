// src/pages/LMSCourseDetail.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  BookOpen, Clock, FileText, Video, MessageCircle, ChevronRight,
  User, Calendar, IndianRupee, Tag, Loader2, CheckCircle2, 
  AlertCircle, Lock, X 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import AuthModal from '../components/common/AuthModal';
import KindlePdfReader from '../components/lms/KindlePdfReader';

const LMSCourseDetail = () => {
  const { slug } = useParams();           
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Enrollment States
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [mediaModal, setMediaModal] = useState({
    open: false,
    type: null,
    url: "",
    title: "",
    storageScope: null,
    allowedPages: null,
    previewMessage: "",
  });
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const originalVideojsXhrRef = useRef(null);

  // Progress tracking states
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [lectureProgress, setLectureProgress] = useState({});
  const [overallProgress, setOverallProgress] = useState(0);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "+91 ",
  });

  // Strong & Consistent getLocalized (same as LmsCourses)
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

  const getExamId = (lecture) => {
    if (!lecture) return null;
    return lecture.exam?._id || lecture.exam || null;
  };

  const getCourseEffectivePrice = (courseData) => {
    if (!courseData) return 0;

    const hasDiscountedPrice =
      courseData.discountedPrice !== null &&
      courseData.discountedPrice !== undefined &&
      String(courseData.discountedPrice).trim() !== "";
    const discounted = hasDiscountedPrice ? Number(courseData.discountedPrice) : NaN;
    if (Number.isFinite(discounted) && discounted >= 0) return discounted;

    const regular = Number(courseData.price);
    if (Number.isFinite(regular) && regular >= 0) return regular;

    return 0;
  };

  const openLecturePdf = (
    lecture,
    hasAccessOverride = Boolean(isEnrolled)
  ) => {
    if (!lecture) {
      toast.error("Book is not available yet.");
      return;
    }

    // 1. Try localized URL from backend (set by site courseController)
    let pdfSource = lecture.pdfUrl;

    // 2. If not present or we want to ensure latest language client-side
    if (typeof lecture.pdfPreviewUrl === 'object' && lecture.pdfPreviewUrl !== null) {
        pdfSource = lecture.pdfPreviewUrl[language] || lecture.pdfPreviewUrl.en || Object.values(lecture.pdfPreviewUrl).find(v => v) || pdfSource;
    } 
    // 3. Fallback to old lecture.pdfLanguages array if exists
    else if (!pdfSource && lecture.pdfLanguages && lecture.pdfLanguages.length > 0) {
        const preferredLang = lecture.pdfLanguages.find((l) => l.lang === language) || lecture.pdfLanguages[0];
        pdfSource = preferredLang?.url;
    }
    // 4. Ultimate fallback to the raw pdf field (might be ID or URL)
    else if (!pdfSource) {
        if (typeof lecture.pdf === 'object' && lecture.pdf !== null) {
            pdfSource = lecture.pdf[language] || lecture.pdf.en || Object.values(lecture.pdf).find(v => v);
        } else {
            pdfSource = lecture.pdf;
        }
    }

    const pdfUrl = getMediaUrl(pdfSource, "pdf");

    if (!pdfUrl) {
      toast.error("PDF not ready yet");
      return;
    }

    setMediaModal({
      open: true,
      type: "pdf",
      url: pdfUrl,
      title: `${getLocalized(lecture.title)} - ${!hasAccessOverride ? "Preview PDF" : "View PDF"}`,
      storageScope: `${course?._id || slug}:${lecture._id}`,
      allowedPages: !hasAccessOverride ? [1, 2, "last"] : null,
      previewMessage: !hasAccessOverride
        ? user
          ? "Enroll to unlock full PDF (only first, second & last page are available)."
          : "Login & enroll to unlock full PDF (only first, second & last page are available)."
        : "",
    });
  };

  const getToken = () => localStorage.getItem('token') || localStorage.getItem('authToken');

  const getHeaders = () => ({
    'Authorization': getToken() ? `Bearer ${getToken()}` : '',
    'Content-Type': 'application/json',
    'Accept-Language': language,
  });

const getMediaUrl = (mediaField, type = 'video') => {
  if (!mediaField) return null;

  const token = getToken();
  const appendToken = (url) => {
    if (!token || !url) return url;
    const isProtected = url.includes('/uploads/pdfs') || url.includes('/uploads/videos') || url.includes('/uploads/hls');
    if (!isProtected) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}token=${token}`;
  };

  // If it's a multiLangField object (IDs or URLs), resolve it based on current language
  if (typeof mediaField === 'object' && mediaField !== null && !mediaField.url && !mediaField.filename && !mediaField.hlsPath) {
      const picked = mediaField[language] || mediaField.en || Object.values(mediaField).find(v => v);
      return getMediaUrl(picked, type);
  }

  // Priority 1: If we already have a path containing 'uploads/' or a full URL
  if (typeof mediaField === 'string' && 
      (mediaField.toLowerCase().includes('uploads/') || mediaField.startsWith('http'))) {
    const baseUrl = mediaField.startsWith('http') 
      ? mediaField 
      : `${import.meta.env.VITE_API_URL}${mediaField.startsWith('/') ? '' : '/'}${mediaField}`;
    return appendToken(baseUrl);
  }

  // Priority 2: If it's a direct URL string (without uploads/ in path but might still be external)
  if (typeof mediaField === 'string' && mediaField.startsWith('http')) {
    return appendToken(mediaField);
  }

  // Priority 3: If we have videoUrl or pdfUrl in the lecture object
  if (typeof mediaField === 'object' && mediaField !== null) {
      if (type === 'video' && mediaField.videoUrl) {
        return getMediaUrl(mediaField.videoUrl, 'video');
      }
      if (type === 'pdf' && mediaField.pdfUrl) {
        return getMediaUrl(mediaField.pdfUrl, 'pdf');
      }
      if (mediaField.url) return getMediaUrl(mediaField.url, type);
  }

  // Fallback: If it's just an ID (old format)
  if (typeof mediaField === 'string' && /^[a-f0-9]{24}$/i.test(mediaField)) {
    console.warn(`Received only ID for ${type}: ${mediaField}.`);
    const baseUrl = `${import.meta.env.VITE_API_URL}/api/v1/site/media/view/${mediaField}`;
    return appendToken(baseUrl);
  }

  return null;
};

 // Video.js Initialization
useEffect(() => {
  if (!mediaModal.open || mediaModal.type !== "video" || !mediaModal.url || !videoRef.current) {
    setIsVideoReady(false);
    return;
  }

  let player = null;

  const initVideo = async () => {
    const token = getToken() || '';

    // Override xhr for auth
    if (!originalVideojsXhrRef.current) originalVideojsXhrRef.current = videojs.xhr;
    const originalXhr = originalVideojsXhrRef.current;
    videojs.xhr = function(options, callback) {
      if (!options.headers) options.headers = {};
      if (token) options.headers.Authorization = `Bearer ${token}`;
      return originalXhr.call(this, options, callback);
    };

    try {
      player = videojs(videoRef.current, {
        controls: true,
        autoplay: false,
        preload: 'auto',
        fluid: false,
        responsive: true,
        fill: true,
        sources: [{
          src: mediaModal.url,
          type: 'application/x-mpegURL'
        }]
      });

      playerRef.current = player;
      player.addClass('vjs-fill');
      try {
        player.el().style.width = '100%';
        player.el().style.height = '100%';
      } catch {
        // ignore
      }

      player.on('canplay', () => setIsVideoReady(true));
      player.on('playing', () => setIsVideoReady(true));
      player.on('error', (err) => {
        console.error("Video.js error:", err);
        toast.error("Failed to load video. Please try again.");
      });

      // Auto-play after ready (optional but recommended for better UX)
      player.ready(() => {
        setTimeout(() => {
          if (player) player.play().catch(() => {});
        }, 800);
      });

    } catch (err) {
      console.error("Failed to initialize video.js:", err);
    }
  };

  initVideo();

  // Cleanup
  return () => {
    if (playerRef.current) {
      playerRef.current.dispose();
      playerRef.current = null;
    }
    setIsVideoReady(false);
    if (originalVideojsXhrRef.current) videojs.xhr = originalVideojsXhrRef.current;
  };
}, [mediaModal.open, mediaModal.type, mediaModal.url]);

  // Fetch Course by Slug
  useEffect(() => {
    const fetchCourse = async () => {
      if (!slug) {
        setError("No course slug provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = await api.get(`/site/courses/${slug}`, { headers: getHeaders() });
        const courseData = res.data.data || res.data;
        setCourse(courseData);
      } catch (err) {
        console.error("Course fetch error:", err);
        setError("Failed to load course details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [slug, language]);

  // Check Enrollment Status
  useEffect(() => {
    const checkEnrollmentStatus = async () => {
      if (!user || !course?._id) {
        setIsEnrolled(false);
        setEnrollmentData(null);
        setCheckingEnrollment(false);
        return;
      }

      try {
        const res = await api.get('/site/enrollments/my-enrollments', { headers: getHeaders() });
        const myEnrollments = res.data.data || [];

        const found = myEnrollments.find(item =>
          ((item.item?._id && String(item.item._id) === String(course._id)) || item.item?.slug === slug) &&
          item.status === 'active'
        );

        // isEnrolled should only be true if there's an actual enrollment record
        // Free courses don't auto-enroll, they just have access via canAccess logic
        setIsEnrolled(!!found);
        setEnrollmentData(found);

        if (found) {
          // Fetch detailed progress
          await fetchEnrollmentProgress(found._id);
        }
      } catch (err) {
        console.error("Enrollment check failed", err);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    checkEnrollmentStatus();
  }, [course?._id, slug, user]);

  // Fetch enrollment progress
  const fetchEnrollmentProgress = async (enrollmentId) => {
    try {
      const res = await api.get(`/site/enrollments/${enrollmentId}/progress`, { headers: getHeaders() });
      const progressData = res.data.data;

      setOverallProgress(progressData.progress || 0);

      // Create lookup map for completed lectures
      const progressMap = {};
      progressData.lectures.forEach(lecture => {
        progressMap[lecture._id] = lecture.isCompleted;
      });
      setLectureProgress(progressMap);
    } catch (err) {
      console.error("Progress fetch failed", err);
    }
  };

  // Mark lecture as complete
  const markLectureComplete = async (lectureId) => {
    if (!enrollmentData) return;

    try {
      const res = await api.post('/site/enrollments/mark-lecture-complete', {
        enrollmentId: enrollmentData._id,
        lectureId: lectureId
      }, { headers: getHeaders() });

      if (res.data.success) {
        toast.success('Lecture marked as completed!');
        setOverallProgress(res.data.progress);
        setLectureProgress(prev => ({
          ...prev,
          [lectureId]: true
        }));
      }
    } catch (err) {
      console.error("Mark complete failed", err);
      toast.error('Failed to mark lecture complete');
    }
  };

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
    if (!course) return;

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
      let finalTitle = getLocalized(course.title, "Untitled Course");
      const finalPrice = getCourseEffectivePrice(course);
      const customerInfo = {
        firstName: String(formData.firstName || "").trim(),
        lastName: String(formData.lastName || "").trim(),
        email: String(formData.email || "").trim(),
        phone: String(formData.phone || "").trim(),
      };

      const payload = {
        itemId: String(course._id),
        itemType: "course",
        title: finalTitle,
        price: finalPrice,
        customerInfo,
        note: `LMS Course Enrollment: ${finalTitle}`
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
                itemType: "course",
                orderType: "course",
                title: finalTitle,
                courseSlug: slug,
                enrollmentId,
              };

              setIsSuccess(true);
              setIsEnrolled(true);
              toast.success("Payment successful! Course enrolled.");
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
        toast.success("Enrollment request sent successfully!");
        setTimeout(() => {
          window.location.reload();
        }, 800);
      } else {
        toast.error(response.data?.message || "Enrollment failed");
      }
    } catch (err) {
      console.error("Enrollment Error:", err);
      if (err.response?.data?.errors) {
        setServerErrors(err.response.data.errors);
      }
      toast.error(err.response?.data?.message || "Failed to enroll. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading || checkingEnrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-700"></div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{t("lmsCourseDetail.messages.oops") || "Oops!"}</h2>
          <p className="text-gray-600">{error || t("lmsCourseDetail.messages.course_not_found") || "Course not found"}</p>
          <Link 
            to="/lms-courses" 
            className="mt-6 inline-block px-6 py-3 bg-green-900 text-white rounded-xl font-medium hover:bg-green-800"
          >
            {t("lmsCourseDetail.messages.back_to_courses") || "Back to Courses"}
          </Link>
        </div>
      </div>
    );
  }

  const isFreeCourse = getCourseEffectivePrice(course) <= 0;
  const canAccess = isEnrolled;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6 text-sm text-gray-500">
          <Link to="/lms-courses" className="hover:text-green-700">{t("lmsCourseDetail.breadcrumb.all_courses") || "All Courses"}</Link>
          <ChevronRight className="mx-2 h-4 w-4 mt-0.5" />
          <span className="text-gray-900 font-medium truncate">
            {getLocalized(course.title)}
          </span>
        </nav>

        {/* Course Header */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="md:flex">
            {/* Thumbnail */}
            <div className="md:w-2/5 lg:w-1/3">
              <img
                src={`${import.meta.env.VITE_API_URL}/uploads/thumbnails/${course.thumbnail}`}
                alt={getLocalized(course.title)}
                className="w-full h-64 md:h-full object-cover"
                onError={(e) => { e.target.src = "/placeholder-course.jpg"; }}
              />
            </div>

            {/* Info */}
            <div className="p-8 md:p-10 flex-1">
              <div className="flex flex-wrap gap-3 mb-4">
                {course.category?.name && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
                    <Tag size={14} className="mr-1" />
                    {course.category.name}
                  </span>
                )}
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
                  {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
                  {course.language || t("lmsCourseDetail.tags.english") || 'English'}
                </span>
                {isEnrolled && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                    <CheckCircle2 size={14} className="mr-1" /> Enrolled
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
                {getLocalized(course.title, "Untitled Course")}
              </h1>

              {course.subtitle && (
                <p className="text-xl text-gray-600 mb-6 font-medium">
                  {getLocalized(course.subtitle)}
                </p>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                {/* <div className="flex items-center">
                  <Clock size={20} className="text-green-700 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">Duration</p>
                    <p className="font-bold">{course.duration || 'N/A'}</p>
                  </div>
                </div> */}

                <div className="flex items-center">
                  <IndianRupee size={20} className="text-green-700 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.price") || "Price"}</p>
                   <p className="font-bold">
  {isFreeCourse ? (
    "Free"
  ) : course.discountedPrice && course.discountedPrice < course.price ? (
    <>
      <span className="line-through text-gray-400 mr-2">
        ₹{course.price}
      </span>
      <span className="text-green-700">
        ₹{course.discountedPrice}
      </span>
    </>
  ) : (
    `₹${course.price}`
  )}
</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <User size={20} className="text-green-700 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.sections.instructor") || "Instructor"}</p>
                    <p className="font-bold">
                      {getLocalized(course.instructor?.name, 'N/A')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Calendar size={20} className="text-green-700 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.updated") || "Updated"}</p>
                    <p className="font-bold">
                      {new Date(course.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {!isEnrolled ? (
                <button
                  onClick={handleEnrollClick}
                  className="w-full py-4 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold text-lg transition shadow-lg"
                >
                  {t("lmsCourseDetail.buttons.enroll_now") || "Enroll Now"}
                </button>
              ) : (
                <div className="w-full py-4 bg-green-100 text-green-700 rounded-2xl font-bold text-center border border-green-200">
                  ✅ {t("lmsCourseDetail.buttons.already_enrolled") || "Already Enrolled"}
                </div>
              )}

              {/* Progress Bar - Show only if enrolled */}
              {isEnrolled && (
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mt-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900">{t("courseProgress.title") || "Your Progress"}</h3>
                    <span className="text-sm font-medium text-gray-600">{overallProgress}% {t("courseProgress.complete") || "Complete"}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${overallProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {t("courseProgress.message") || "Keep learning to complete this course!"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Description & Lectures */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-black mb-6 text-gray-900">{t("lmsCourseDetail.sections.about_course") || "About This Course"}</h2>
              <div className="prose max-w-none text-gray-700 leading-relaxed">
                {getLocalized(course.description, t("Courses.noDescription") || "No description available.")}
              </div>
            </div>

            {/* Lectures */}
           <div className="bg-white rounded-2xl p-8 shadow-lg">
  <h2 className="text-2xl font-black mb-6 text-gray-900 flex items-center gap-3">
    <BookOpen size={28} className="text-green-700" />
    {t("lmsCourseDetail.sections.course_content") || "Course Content"}
  </h2>

  {((course.lectures && course.lectures.length > 0) || 
    (course.sections && course.sections.length > 0)) ? (
    <div className="space-y-6">
      {((course.lectures && course.lectures.length > 0) 
        ? [{ title: { en: 'Lectures' }, lectures: course.lectures }] 
        : (course.sections || [])
      ).map((section, sIdx) => (
        <div key={`section-${sIdx}`} className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900">
            {getLocalized(section.title, `Section ${sIdx + 1}`)}
          </h3>

          <div className="space-y-4">
            {(section.lectures || []).map((lecture, idx) => (
              <div 
                key={lecture._id || `${sIdx}-${idx}`}
                className="border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-all bg-gray-50/50"
              >
                {/* Lecture Title */}
                <div className="flex justify-between items-start mb-5">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-900 font-black text-sm">
                      {idx + 1}
                    </span>
                    {getLocalized(lecture.title, "Untitled Lecture")}
                  </h3>

                  <div className="flex items-center gap-2">
                    {lecture.isActive && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                        Active
                      </span>
                    )}
                    {canAccess && lectureProgress[lecture._id] && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 size={12} /> Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Lecture Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {lecture.duration && (
                    <div className="flex items-center gap-3">
                      <Clock size={18} className="text-gray-600" />
                      <div>
                        <p className="text-xs text-gray-500">Duration</p>
                        <p className="font-medium">{lecture.duration}</p>
                      </div>
                    </div>
                  )}

                  {/* === VIDEO BUTTON === */}
                  {(lecture.video || lecture.videoUrl) && (
                    canAccess ? (
                      <button
                        type="button"
                        onClick={() => {
                          const videoUrl = getMediaUrl(lecture.videoUrl || lecture.video, 'video');
                          if (!videoUrl) {
                            toast.error("Video is not ready yet.");
                            return;
                          }
                          setMediaModal({
                            open: true,
                            type: "video",
                            url: videoUrl,
                            title: getLocalized(lecture.title, "Lecture Video"),   // ← Using lecture title
                          });
                        }}
                        className="flex items-center gap-3 cursor-pointer text-left hover:text-green-700 transition-colors"
                      >
                        <Video size={18} className="text-green-700" />
                        <div>
                          <p className="text-xs text-gray-500">Video</p>
                          <p className="font-medium text-green-700">Watch Now</p>
                        </div>
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 opacity-60 cursor-not-allowed">
                        <Video size={18} className="text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">Video</p>
                          <p className="font-medium text-gray-400">Locked</p>
                        </div>
                        <Lock size={14} className="text-gray-400" />
                      </div>
                    )
                  )}

                {/* === PDF BUTTON (Multiple Languages) === */}
                {(() => {
                  const hasExactLangPdf = (lecture.pdfPreviewUrl && !!lecture.pdfPreviewUrl[language]) || 
                                          (lecture.pdf && typeof lecture.pdf === 'object' && !!lecture.pdf[language]) ||
                                          (lecture.pdfUrl && !lecture.pdfLanguages?.length) || // Fallback for old direct URLs
                                          (lecture.pdfLanguages && lecture.pdfLanguages.some(l => l.lang === language && l.url));
                  
                  const anyPdfExists = lecture.pdf || lecture.pdfUrl || (lecture.pdfLanguages && lecture.pdfLanguages.length > 0);
                  
                  if (!anyPdfExists) return null;

                  return (
                    <button
                      type="button"
                      onClick={() => {
                        const preferredLang =
                          lecture.pdfLanguages && lecture.pdfLanguages.length > 0
                            ? lecture.pdfLanguages.find((l) => l.lang === language) || lecture.pdfLanguages[0]
                            : null;

                        const pdfUrl = getMediaUrl(preferredLang?.url || lecture.pdfUrl || lecture.pdf, "pdf");

                        if (!pdfUrl) {
                          toast.error("PDF not ready yet");
                          return;
                        }

                        openLecturePdf(lecture, canAccess);
                      }}
                      className={`flex items-center gap-3 cursor-pointer text-left transition-all ${hasExactLangPdf ? 'hover:text-green-700' : 'opacity-50 grayscale hover:opacity-80'}`}
                    >
                      <FileText size={18} className={canAccess && hasExactLangPdf ? "text-green-700" : "text-gray-600"} />
                      <div>
                        <p className="text-xs text-gray-500">PDF Notes</p>
                        <p className={`font-medium ${canAccess && hasExactLangPdf ? "text-green-700" : "text-gray-700"}`}>
                          {canAccess ? (hasExactLangPdf ? "View PDF" : "View PDF (Other Lang)") : (hasExactLangPdf ? "Preview PDF" : "Preview PDF (Other Lang)")}
                        </p>
                      </div>
                      {!canAccess && <Lock size={14} className="text-gray-400" />}
                    </button>
                  );
                })()}
                        {getExamId(lecture) ? (
                          canAccess ? (
                            <button
                              type="button"
                              onClick={() => {
                                const examId = getExamId(lecture);
                                if (!examId) {
                                  toast.error(t("lmsCourseDetail.messages.exam_not_ready") || "Exam is not available");
                                  return;
                                }
                                if (!user) {
                                  setShowAuthModal(true);
                                  return;
                                }
                                navigate(`/exam/${examId}`);
                              }}
                              className="flex items-center gap-3 cursor-pointer text-left"
                            >
                              <Calendar size={18} className="text-green-700" />
                              <div>
                                <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
                                <p className="font-medium text-green-700">{t("admin.exam.start_exam") || "Start Exam"}</p>
                              </div>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (!user) {
                                  setShowAuthModal(true);
                                  return;
                                }
                                setShowEnrollModal(true);
                              }}
                              className="flex items-center gap-3 cursor-pointer text-left hover:opacity-80 transition-opacity"
                            >
                              <Calendar size={18} className="text-yellow-600" />
                              <div>
                                <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
                                <p className="font-medium text-yellow-600">{t("lmsCourseDetail.messages.enroll_to_access") || "Enroll to Access"}</p>
                              </div>
                              <Lock size={14} className="text-yellow-600" />
                            </button>
                          )
                        ) : null}
                      </div>

                      {/* Mark Complete Button */}
                      {isEnrolled && !lectureProgress[lecture._id] && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <button
                            onClick={() => markLectureComplete(lecture._id)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors"
                          >
                            <CheckCircle2 size={16} />
                            Mark as Completed
                          </button>
                        </div>
                      )}

                      {lecture.whatsappGroupLink && (
                        <div className="mt-5">
                          {isEnrolled ? (
                            <a
                              href={lecture.whatsappGroupLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 font-medium underline text-green-700 hover:text-green-900"
                            >
                              <MessageCircle size={18} />
                              {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
                            </a>
                          ) : (
                            <button
                              onClick={() => toast.error("Please enroll to join the group")}
                              className="inline-flex items-center gap-2 font-medium underline text-gray-400 cursor-not-allowed"
                            >
                              <MessageCircle size={18} />
                              {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 italic">
                  {t("lmsCourseDetail.messages.no_lectures") || "No lectures added to this course yet."}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {course.instructor && (
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
                  <User size={24} className="text-green-700" />
                  {t("lmsCourseDetail.labels.instructor") || "Instructor"}
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  {course.instructor.avatar && (
                    <img
                      src={course.instructor.avatar}
                      alt={getLocalized(course.instructor.name)}
                      className="w-16 h-16 rounded-full object-cover border-2 border-green-100"
                    />
                  )}
                  <div>
                    <p className="font-bold text-lg">{getLocalized(course.instructor.name)}</p>
                    <p className="text-sm text-gray-600">
                      {getLocalized(course.instructor.designation, '—')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-green-800 to-green-900 text-white rounded-2xl p-6 shadow-xl">
              <h3 className="text-xl font-bold mb-6">{t("lmsCourseDetail.sections.course_highlights") || "Course Highlights"}</h3>
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-3">
                  <BookOpen size={20} />
                  {course.lectures?.length || 0} Lectures
                </li>
                {course.duration && (
                  <li className="flex items-center gap-3">
                    <Clock size={20} /> {course.duration}
                  </li>
                )}
                <li className="flex items-center gap-3">
                  <Tag size={20} />
                  {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Enrollment Modal */}
      <AnimatePresence>
       {showEnrollModal && (
    <div key="enroll-modal-backdrop" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70">
      <motion.div
        key="enroll-modal-content"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden"
      >
              <div className="bg-green-900 text-white p-6 flex justify-between items-center">
                <h2 className="text-xl font-bold">{t("lmsCourseDetail.messages.complete_enrollment") || "Complete Your Enrollment"}</h2>
                <button onClick={() => setShowEnrollModal(false)}>
                  <X size={24} />
                </button>
              </div>

              {isSuccess ? (
                <div className="p-12 text-center space-y-6">
                  <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
                  <h3 className="text-2xl font-bold text-gray-900">{t("lmsCourseDetail.messages.enrollment_sent") || "Enrollment Request Sent!"}</h3>
                  <p className="text-gray-600">{t("lmsCourseDetail.messages.team_contact") || "Our team will contact you shortly."}</p>
                  <button 
                    onClick={() => {
                      setShowEnrollModal(false);
                      setIsSuccess(false);
                    }}
                    className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800"
                  > 
                    {t("lmsCourseDetail.buttons.close") ||"Close"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnrollmentSubmit} className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.first_name") || "First Name"}</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className={`w-full px-4 py-3 border rounded-xl ${serverErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                      />
                      {serverErrors.firstName && (
                        <p className="text-xs text-red-600 mt-1">{serverErrors.firstName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.last_name") || "Last Name"}</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.email") || "Email"}</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-xl ${serverErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {serverErrors.email && (
                      <p className="text-xs text-red-600 mt-1">{serverErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.phone") || "Phone Number"}</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border rounded-xl ${serverErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {serverErrors.phone && (
                      <p className="text-xs text-red-600 mt-1">{serverErrors.phone}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {t("lmsCourseDetail.buttons.processing") || "Processing..."}
                      </>
                    ) : (
                      t("lmsCourseDetail.buttons.confirm_enrollment") || "Confirm Enrollment"
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

{/* Media Viewer Modal - FIXED & PLAYABLE */}
<AnimatePresence mode="wait">
  {mediaModal.open && (
    <div 
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90"
      key="media-backdrop"
    >
      <motion.div
        key={`media-content-${mediaModal.type}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl w-full max-w-[96vw] h-[96vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-green-900 text-white p-4 flex justify-between items-center flex-shrink-0">
          <h3 className="text-lg font-bold truncate pr-4">{mediaModal.title}</h3>
          <button 
            onClick={() => {
              setMediaModal({
                open: false,
                type: null,
                url: "",
                title: "",
                storageScope: null,
                allowedPages: null,
                previewMessage: "",
              });
              setIsVideoReady(false);
            }}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Video Content */}
        {mediaModal.type === "video" && (
          <div className="flex-1 bg-black relative">
            {!isVideoReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-20">
                <Loader2 className="w-12 h-12 animate-spin text-white" />
                <p className="text-white mt-4">Loading video...</p>
              </div>
            )}

            <div className="w-full h-full">
              <video
                ref={videoRef}
                className="video-js vjs-big-play-centered vjs-fill w-full h-full"
                controls
                playsInline
                crossOrigin="anonymous"
              />
            </div>
          </div>
        )}

        {/* PDF Content - unchanged */}
        {mediaModal.type === "pdf" && (
          <div className="flex-1 overflow-hidden">
            <KindlePdfReader
              url={mediaModal.url}
              token={getToken()}
              title={mediaModal.title || "PDF"}
              userKey={user?._id || user?.email || null}
              storageScope={mediaModal.storageScope}
              allowedPages={mediaModal.allowedPages}
              previewMessage={mediaModal.previewMessage}
              unlockLabel={canAccess ? "Read full" : user ? "Enroll" : "Login / Enroll"}
              onRequestUnlock={() => {
                if (canAccess) {
                  setMediaModal((prev) => ({
                    ...prev,
                    allowedPages: null,
                    previewMessage: "",
                    title: String(prev?.title || "PDF").replace("Preview PDF", "View PDF"),
                  }));
                  return;
                }

                setMediaModal({
                  open: false,
                  type: null,
                  url: "",
                  title: "",
                  storageScope: null,
                  allowedPages: null,
                  previewMessage: "",
                });

                if (!user) {
                  setShowAuthModal(true);
                  return;
                }
                setShowEnrollModal(true);
              }}
            />
          </div>
        )}
      </motion.div>
    </div>
  )}
</AnimatePresence>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialView="login"
      />
    </div>
  );
};

export default LMSCourseDetail;


// // src/pages/LMSCourseDetail.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useParams, Link, useNavigate } from 'react-router-dom';
// import api from '../services/api';
// import {
//   BookOpen, Clock, FileText, Video, MessageCircle, ChevronRight,
//   User, Calendar, IndianRupee, Tag, Loader2, CheckCircle2,
//   AlertCircle, Lock, X
// } from 'lucide-react';
// import { useLanguage } from '../context/LanguageContext';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../context/AuthContext';
// import { toast } from 'react-hot-toast';
// import videojs from 'video.js';
// import 'video.js/dist/video-js.css';
// import AuthModal from '../components/common/AuthModal';
// import KindlePdfReader from '../components/lms/KindlePdfReader';

// const LMSCourseDetail = () => {
//   const { slug } = useParams();
//   const navigate = useNavigate();
//   const { t, language } = useLanguage();
//   const { user } = useAuth();

//   const [course, setCourse] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // Enrollment States
//   const [isEnrolled, setIsEnrolled] = useState(false);
//   const [checkingEnrollment, setCheckingEnrollment] = useState(true);
//   const [showEnrollModal, setShowEnrollModal] = useState(false);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [isSuccess, setIsSuccess] = useState(false);
//   const [serverErrors, setServerErrors] = useState({});
//   const [mediaModal, setMediaModal] = useState({
//     open: false,
//     type: null,
//     url: "",
//     title: "",
//     storageScope: null,
//     allowedPages: null,
//     previewMessage: "",
//   });
//   const [isVideoReady, setIsVideoReady] = useState(false);
//   const [showAuthModal, setShowAuthModal] = useState(false);
//   const videoRef = useRef(null);
//   const playerRef = useRef(null);
//   const originalVideojsXhrRef = useRef(null);

//   // Progress tracking states
//   const [enrollmentData, setEnrollmentData] = useState(null);
//   const [lectureProgress, setLectureProgress] = useState({});
//   const [overallProgress, setOverallProgress] = useState(0);

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     phone: "+91 ",
//   });

//   // Strong & Consistent getLocalized (same as LmsCourses)
//   const getLocalized = (obj, fallback = "—") => {
//     if (!obj) return fallback;
//     if (typeof obj === 'string') return obj;

//     if (typeof obj === 'object' && obj !== null) {
//       return obj[language] ||
//         obj.en ||
//         obj.hi ||
//         obj.gu ||
//         Object.values(obj).find(v => typeof v === 'string' && v.trim().length > 1) ||
//         fallback;
//     }
//     return String(obj);
//   };

//   const getExamId = (lecture) => {
//     if (!lecture) return null;
//     return lecture.exam?._id || lecture.exam || null;
//   };

//   const getCourseEffectivePrice = (courseData) => {
//     if (!courseData) return 0;

//     const hasDiscountedPrice =
//       courseData.discountedPrice !== null &&
//       courseData.discountedPrice !== undefined &&
//       String(courseData.discountedPrice).trim() !== "";
//     const discounted = hasDiscountedPrice ? Number(courseData.discountedPrice) : NaN;
//     if (Number.isFinite(discounted) && discounted >= 0) return discounted;

//     const regular = Number(courseData.price);
//     if (Number.isFinite(regular) && regular >= 0) return regular;

//     return 0;
//   };

//   const openLecturePdf = (
//     lecture,
//     hasAccessOverride = Boolean(isEnrolled)
//   ) => {
//     if (!lecture) {
//       toast.error("Book is not available yet.");
//       return;
//     }

//     const preferredLang =
//       lecture.pdfLanguages && lecture.pdfLanguages.length > 0
//         ? lecture.pdfLanguages.find((l) => l.lang === language) || lecture.pdfLanguages[0]
//         : null;

//     const pdfUrl = getMediaUrl(preferredLang?.url || lecture.pdfUrl || lecture.pdf, "pdf");

//     if (!pdfUrl) {
//       toast.error("PDF not ready yet");
//       return;
//     }

//     setMediaModal({
//       open: true,
//       type: "pdf",
//       url: pdfUrl,
//       title: `${getLocalized(lecture.title)} - ${!hasAccessOverride ? "Preview PDF" : "View PDF"}`,
//       storageScope: `${course?._id || slug}:${lecture._id}`,
//       allowedPages: !hasAccessOverride ? [1, 2, "last"] : null,
//       previewMessage: !hasAccessOverride
//         ? user
//           ? "Enroll to unlock full PDF (only first, second & last page are available)."
//           : "Login & enroll to unlock full PDF (only first, second & last page are available)."
//         : "",
//     });
//   };

//   const getToken = () => localStorage.getItem('token') || localStorage.getItem('authToken');

//   const getHeaders = () => ({
//     'Authorization': getToken() ? `Bearer ${getToken()}` : '',
//     'Content-Type': 'application/json',
//     'Accept-Language': language,
//   });

//   const getMediaUrl = (mediaField, type = 'video') => {
//     if (!mediaField) return null;

//     // Priority 1: If we already have a full URL (videoUrl or pdfUrl)
//     if (typeof mediaField === 'string' &&
//       (mediaField.includes('/uploads/') || mediaField.startsWith('http'))) {
//       return mediaField.startsWith('http')
//         ? mediaField
//         : `${import.meta.env.VITE_API_URL}${mediaField.startsWith('/') ? '' : '/'}${mediaField}`;
//     }

//     // Priority 2: If it's a direct URL string
//     if (typeof mediaField === 'string' && mediaField.startsWith('http')) {
//       return mediaField;
//     }

//     // Priority 3: If we have videoUrl or pdfUrl in the lecture object
//     if (type === 'video' && mediaField.videoUrl) {
//       return getMediaUrl(mediaField.videoUrl, 'video');
//     }
//     if (type === 'pdf' && mediaField.pdfUrl) {
//       return getMediaUrl(mediaField.pdfUrl, 'pdf');
//     }

//     // Fallback: If it's just an ID (old format)
//     if (typeof mediaField === 'string' && /^[a-f0-9]{24}$/i.test(mediaField)) {
//       console.warn(`Received only ID for ${type}: ${mediaField}. Using videoUrl/pdfUrl if available.`);
//       return null; // We cannot build URL from ID alone
//     }

//     return null;
//   };

//   // Video.js Initialization
//   useEffect(() => {
//     if (!mediaModal.open || mediaModal.type !== "video" || !mediaModal.url || !videoRef.current) {
//       setIsVideoReady(false);
//       return;
//     }

//     let player = null;

//     const initVideo = async () => {
//       const token = getToken() || '';

//       // Override xhr for auth
//       if (!originalVideojsXhrRef.current) originalVideojsXhrRef.current = videojs.xhr;
//       const originalXhr = originalVideojsXhrRef.current;
//       videojs.xhr = function (options, callback) {
//         if (!options.headers) options.headers = {};
//         if (token) options.headers.Authorization = `Bearer ${token}`;
//         return originalXhr.call(this, options, callback);
//       };

//       try {
//         player = videojs(videoRef.current, {
//           controls: true,
//           autoplay: false,
//           preload: 'auto',
//           fluid: false,
//           responsive: true,
//           fill: true,
//           sources: [{
//             src: mediaModal.url,
//             type: 'application/x-mpegURL'
//           }]
//         });

//         playerRef.current = player;
//         player.addClass('vjs-fill');
//         try {
//           player.el().style.width = '100%';
//           player.el().style.height = '100%';
//         } catch {
//           // ignore
//         }

//         player.on('canplay', () => setIsVideoReady(true));
//         player.on('playing', () => setIsVideoReady(true));
//         player.on('error', (err) => {
//           console.error("Video.js error:", err);
//           toast.error("Failed to load video. Please try again.");
//         });

//         // Auto-play after ready (optional but recommended for better UX)
//         player.ready(() => {
//           setTimeout(() => {
//             if (player) player.play().catch(() => { });
//           }, 800);
//         });

//       } catch (err) {
//         console.error("Failed to initialize video.js:", err);
//       }
//     };

//     initVideo();

//     // Cleanup
//     return () => {
//       if (playerRef.current) {
//         playerRef.current.dispose();
//         playerRef.current = null;
//       }
//       setIsVideoReady(false);
//       if (originalVideojsXhrRef.current) videojs.xhr = originalVideojsXhrRef.current;
//     };
//   }, [mediaModal.open, mediaModal.type, mediaModal.url]);

//   // Fetch Course by Slug
//   useEffect(() => {
//     const fetchCourse = async () => {
//       if (!slug) {
//         setError("No course slug provided");
//         setLoading(false);
//         return;
//       }

//       try {
//         setLoading(true);
//         setError(null);

//         const res = await api.get(`/site/courses/${slug}`, { headers: getHeaders() });
//         const courseData = res.data.data || res.data;
//         setCourse(courseData);
//       } catch (err) {
//         console.error("Course fetch error:", err);
//         setError("Failed to load course details. Please try again later.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCourse();
//   }, [slug]);

//   // Check Enrollment Status
//   useEffect(() => {
//     const checkEnrollmentStatus = async () => {
//       if (!user || !course?._id) {
//         setIsEnrolled(false);
//         setEnrollmentData(null);
//         setCheckingEnrollment(false);
//         return;
//       }

//       try {
//         const res = await api.get('/site/enrollments/my-enrollments', { headers: getHeaders() });
//         const myEnrollments = res.data.data || [];

//         const found = myEnrollments.find(item =>
//           ((item.item?._id && String(item.item._id) === String(course._id)) || item.item?.slug === slug) &&
//           item.status === 'active'
//         );

//         // isEnrolled should only be true if there's an actual enrollment record
//         // Free courses don't auto-enroll, they just have access via canAccess logic
//         setIsEnrolled(!!found);
//         setEnrollmentData(found);

//         if (found) {
//           // Fetch detailed progress
//           await fetchEnrollmentProgress(found._id);
//         }
//       } catch (err) {
//         console.error("Enrollment check failed", err);
//       } finally {
//         setCheckingEnrollment(false);
//       }
//     };

//     checkEnrollmentStatus();
//   }, [course?._id, slug, user]);

//   // Fetch enrollment progress
//   const fetchEnrollmentProgress = async (enrollmentId) => {
//     try {
//       const res = await api.get(`/site/enrollments/${enrollmentId}/progress`, { headers: getHeaders() });
//       const progressData = res.data.data;

//       setOverallProgress(progressData.progress || 0);

//       // Create lookup map for completed lectures
//       const progressMap = {};
//       progressData.lectures.forEach(lecture => {
//         progressMap[lecture._id] = lecture.isCompleted;
//       });
//       setLectureProgress(progressMap);
//     } catch (err) {
//       console.error("Progress fetch failed", err);
//     }
//   };

//   // Mark lecture as complete
//   const markLectureComplete = async (lectureId) => {
//     if (!enrollmentData) return;

//     try {
//       const res = await api.post('/site/enrollments/mark-lecture-complete', {
//         enrollmentId: enrollmentData._id,
//         lectureId: lectureId
//       }, { headers: getHeaders() });

//       if (res.data.success) {
//         toast.success('Lecture marked as completed!');
//         setOverallProgress(res.data.progress);
//         setLectureProgress(prev => ({
//           ...prev,
//           [lectureId]: true
//         }));
//       }
//     } catch (err) {
//       console.error("Mark complete failed", err);
//       toast.error('Failed to mark lecture complete');
//     }
//   };

//   // Auto-fill form
//   useEffect(() => {
//     if (user) {
//       setFormData({
//         firstName: user.firstName || "",
//         lastName: user.lastName || "",
//         email: user.email || "",
//         phone: user.phone || "+91 ",
//       });
//     }
//   }, [user]);

//   const handleEnrollClick = () => {
//     if (!user) {
//       setShowAuthModal(true);
//       return;
//     }
//     setShowEnrollModal(true);
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));

//     if (serverErrors[name]) {
//       setServerErrors(prev => {
//         const updated = { ...prev };
//         delete updated[name];
//         return updated;
//       });
//     }
//   };

//   const loadCashfree = async () => {
//     if (window.Cashfree) return window.Cashfree;
//     return new Promise((resolve) => {
//       const script = document.createElement("script");
//       script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
//       script.onload = () => resolve(window.Cashfree);
//       script.onerror = () => resolve(null);
//       document.body.appendChild(script);
//     });
//   };

//   // Safe Enrollment Submit
//   const handleEnrollmentSubmit = async (e) => {
//     e.preventDefault();
//     if (!course) return;

//     const clientErrors = {};
//     const trimmedFirstName = String(formData.firstName || "").trim();
//     const trimmedEmail = String(formData.email || "").trim();
//     const rawPhone = String(formData.phone || "").trim();
//     const phoneDigits = rawPhone.replace(/\D/g, "");
//     const localPhoneDigits = phoneDigits.startsWith("91") ? phoneDigits.slice(2) : phoneDigits;

//     if (!trimmedFirstName) clientErrors.firstName = "First name is required";
//     if (!trimmedEmail) clientErrors.email = "Email is required";
//     if (!rawPhone || localPhoneDigits.length < 10) {
//       clientErrors.phone = "Phone number is required";
//     }

//     if (Object.keys(clientErrors).length > 0) {
//       setServerErrors(clientErrors);
//       toast.error("Please fill required fields");
//       return;
//     }

//     setIsProcessing(true);
//     setServerErrors({});

//     try {
//       let finalTitle = getLocalized(course.title, "Untitled Course");
//       const finalPrice = getCourseEffectivePrice(course);
//       const customerInfo = {
//         firstName: String(formData.firstName || "").trim(),
//         lastName: String(formData.lastName || "").trim(),
//         email: String(formData.email || "").trim(),
//         phone: String(formData.phone || "").trim(),
//       };

//       const payload = {
//         itemId: String(course._id),
//         itemType: "course",
//         title: finalTitle,
//         price: finalPrice,
//         customerInfo,
//         note: `LMS Course Enrollment: ${finalTitle}`
//       };

//       if (finalPrice > 0) {
//         const response = await api.post('/site/shopify/draft-orders', {
//           ...payload,
//           initiateCashfree: true,
//         }, {
//           headers: getHeaders()
//         });

//         if (!response.data?.success) {
//           toast.error(response.data?.message || "Failed to initiate payment");
//           return;
//         }

//         const { paymentSessionId, cashfreeOrderId, draftOrderId, enrollmentId } = response.data;
//         if (!paymentSessionId) {
//           toast.error(response.data?.message || "Payment session id is missing.");
//           return;
//         }

//         const CashfreeInit = await loadCashfree();
//         if (!CashfreeInit) {
//           toast.error("Failed to load Cashfree SDK");
//           return;
//         }

//         const cashfree = CashfreeInit({
//           mode: "production",
//         });

//         await cashfree.checkout({
//           paymentSessionId,
//           redirectTarget: "_modal",
//         }).then(async (result) => {
//           if (result.error) {
//             toast.error(result.error.message || "Payment Failed");
//             return;
//           }

//           if (result.paymentDetails) {
//             const verifyRes = await api.post('/site/shopify/cashfree/verify', {
//               order_id: cashfreeOrderId,
//               draftOrderId,
//             }, {
//               headers: getHeaders()
//             });

//             if (verifyRes.data?.success) {
//               const successOrder = {
//                 ...verifyRes.data,
//                 success: true,
//                 total_amount: finalPrice,
//                 paymentMethod: "online",
//                 itemType: "course",
//                 orderType: "course",
//                 title: finalTitle,
//                 courseSlug: slug,
//                 enrollmentId,
//               };

//               setIsSuccess(true);
//               setIsEnrolled(true);
//               toast.success("Payment successful! Course enrolled.");
//               try {
//                 localStorage.setItem("last_checkout_success", JSON.stringify(successOrder));
//               } catch { }
//               navigate("/checkout-success", {
//                 state: {
//                   order: successOrder,
//                 },
//               });
//             } else {
//               toast.error("Payment verification failed");
//             }
//           }
//         });

//         return;
//       }

//       const response = await api.post('/site/shopify/draft-orders', payload, {
//         headers: getHeaders()
//       });

//       if (response.data?.success) {
//         setIsSuccess(true);
//         setIsEnrolled(true);
//         toast.success("Enrollment request sent successfully!");
//         setTimeout(() => {
//           window.location.reload();
//         }, 800);
//       } else {
//         toast.error(response.data?.message || "Enrollment failed");
//       }
//     } catch (err) {
//       console.error("Enrollment Error:", err);
//       if (err.response?.data?.errors) {
//         setServerErrors(err.response.data.errors);
//       }
//       toast.error(err.response?.data?.message || "Failed to enroll. Please try again.");
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   if (loading || checkingEnrollment) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-700"></div>
//       </div>
//     );
//   }

//   if (error || !course) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-2xl font-bold text-gray-800 mb-4">{t("lmsCourseDetail.messages.oops") || "Oops!"}</h2>
//           <p className="text-gray-600">{error || t("lmsCourseDetail.messages.course_not_found") || "Course not found"}</p>
//           <Link
//             to="/lms-courses"
//             className="mt-6 inline-block px-6 py-3 bg-green-900 text-white rounded-xl font-medium hover:bg-green-800"
//           >
//             {t("lmsCourseDetail.messages.back_to_courses") || "Back to Courses"}
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const isFreeCourse = getCourseEffectivePrice(course) <= 0;
//   const canAccess = isEnrolled;

//   return (
//     <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Breadcrumb */}
//         <nav className="flex mb-6 text-sm text-gray-500">
//           <Link to="/lms-courses" className="hover:text-green-700">{t("lmsCourseDetail.breadcrumb.all_courses") || "All Courses"}</Link>
//           <ChevronRight className="mx-2 h-4 w-4 mt-0.5" />
//           <span className="text-gray-900 font-medium truncate">
//             {getLocalized(course.title)}
//           </span>
//         </nav>

//         {/* Course Header */}
//         <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
//           <div className="md:flex">
//             {/* Thumbnail */}
//             <div className="md:w-2/5 lg:w-1/3">
//               <img
//                 src={`${import.meta.env.VITE_API_URL}/uploads/thumbnails/${course.thumbnail}`}
//                 alt={getLocalized(course.title)}
//                 className="w-full h-64 md:h-full object-cover"
//                 onError={(e) => { e.target.src = "/placeholder-course.jpg"; }}
//               />
//             </div>

//             {/* Info */}
//             <div className="p-8 md:p-10 flex-1">
//               <div className="flex flex-wrap gap-3 mb-4">
//                 {course.category?.name && (
//                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
//                     <Tag size={14} className="mr-1" />
//                     {course.category.name}
//                   </span>
//                 )}
//                 <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
//                   {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
//                 </span>
//                 <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
//                   {course.language || t("lmsCourseDetail.tags.english") || 'English'}
//                 </span>
//                 {isEnrolled && (
//                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
//                     <CheckCircle2 size={14} className="mr-1" /> Enrolled
//                   </span>
//                 )}
//               </div>

//               <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
//                 {getLocalized(course.title, "Untitled Course")}
//               </h1>

//               {course.subtitle && (
//                 <p className="text-xl text-gray-600 mb-6 font-medium">
//                   {getLocalized(course.subtitle)}
//                 </p>
//               )}

//               <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
//                 {/* <div className="flex items-center">
//                   <Clock size={20} className="text-green-700 mr-3" />
//                   <div>
//                     <p className="text-xs text-gray-500 uppercase font-bold">Duration</p>
//                     <p className="font-bold">{course.duration || 'N/A'}</p>
//                   </div>
//                 </div> */}

//                 <div className="flex items-center">
//                   <IndianRupee size={20} className="text-green-700 mr-3" />
//                   <div>
//                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.price") || "Price"}</p>
//                     <p className="font-bold">
//                       {isFreeCourse ? (
//                         "Free"
//                       ) : course.discountedPrice && course.discountedPrice < course.price ? (
//                         <>
//                           <span className="line-through text-gray-400 mr-2">
//                             ₹{course.price}
//                           </span>
//                           <span className="text-green-700">
//                             ₹{course.discountedPrice}
//                           </span>
//                         </>
//                       ) : (
//                         `₹${course.price}`
//                       )}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center">
//                   <User size={20} className="text-green-700 mr-3" />
//                   <div>
//                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.sections.instructor") || "Instructor"}</p>
//                     <p className="font-bold">
//                       {getLocalized(course.instructor?.name, 'N/A')}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center">
//                   <Calendar size={20} className="text-green-700 mr-3" />
//                   <div>
//                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.updated") || "Updated"}</p>
//                     <p className="font-bold">
//                       {new Date(course.updatedAt).toLocaleDateString()}
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               {!isEnrolled ? (
//                 <button
//                   onClick={handleEnrollClick}
//                   className="w-full py-4 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold text-lg transition shadow-lg"
//                 >
//                   {t("lmsCourseDetail.buttons.enroll_now") || "Enroll Now"}
//                 </button>
//               ) : (
//                 <div className="w-full py-4 bg-green-100 text-green-700 rounded-2xl font-bold text-center border border-green-200">
//                   ✅ {t("lmsCourseDetail.buttons.already_enrolled") || "Already Enrolled"}
//                 </div>
//               )}

//               {/* Progress Bar - Show only if enrolled */}
//               {isEnrolled && (
//                 <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mt-5">
//                   <div className="flex items-center justify-between mb-3">
//                     <h3 className="text-lg font-bold text-gray-900">{t("courseProgress.title") || "Your Progress"}</h3>
//                     <span className="text-sm font-medium text-gray-600">{overallProgress}% {t("courseProgress.complete") || "Complete"}</span>
//                   </div>
//                   <div className="w-full bg-gray-200 rounded-full h-3">
//                     <div
//                       className="bg-green-600 h-3 rounded-full transition-all duration-300"
//                       style={{ width: `${overallProgress}%` }}
//                     ></div>
//                   </div>
//                   <p className="text-xs text-gray-500 mt-2">
//                     {t("courseProgress.message") || "Keep learning to complete this course!"}
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Left - Description & Lectures */}
//           <div className="lg:col-span-2 space-y-8">
//             {/* Description */}
//             <div className="bg-white rounded-2xl p-8 shadow-lg">
//               <h2 className="text-2xl font-black mb-6 text-gray-900">{t("lmsCourseDetail.sections.about_course") || "About This Course"}</h2>
//               <div className="prose max-w-none text-gray-700 leading-relaxed">
//                 {getLocalized(course.description, t("Courses.noDescription") || "No description available.")}
//               </div>
//             </div>

//             {/* Lectures */}
//             <div className="bg-white rounded-2xl p-8 shadow-lg">
//               <h2 className="text-2xl font-black mb-6 text-gray-900 flex items-center gap-3">
//                 <BookOpen size={28} className="text-green-700" />
//                 {t("lmsCourseDetail.sections.course_content") || "Course Content"}
//               </h2>

//               {((course.lectures && course.lectures.length > 0) ||
//                 (course.sections && course.sections.length > 0)) ? (
//                 <div className="space-y-6">
//                   {((course.lectures && course.lectures.length > 0)
//                     ? [{ title: { en: 'Lectures' }, lectures: course.lectures }]
//                     : (course.sections || [])
//                   ).map((section, sIdx) => (
//                     <div key={`section-${sIdx}`} className="space-y-4">
//                       <h3 className="text-xl font-bold text-gray-900">
//                         {getLocalized(section.title, `Section ${sIdx + 1}`)}
//                       </h3>

//                       <div className="space-y-4">
//                         {(section.lectures || []).map((lecture, idx) => (
//                           <div
//                             key={lecture._id || `${sIdx}-${idx}`}
//                             className="border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-all bg-gray-50/50"
//                           >
//                             {/* Lecture Title */}
//                             <div className="flex justify-between items-start mb-5">
//                               <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3">
//                                 <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-900 font-black text-sm">
//                                   {idx + 1}
//                                 </span>
//                                 {getLocalized(lecture.title, "Untitled Lecture")}
//                               </h3>

//                               <div className="flex items-center gap-2">
//                                 {lecture.isActive && (
//                                   <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
//                                     Active
//                                   </span>
//                                 )}
//                                 {canAccess && lectureProgress[lecture._id] && (
//                                   <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold flex items-center gap-1">
//                                     <CheckCircle2 size={12} /> Completed
//                                   </span>
//                                 )}
//                               </div>
//                             </div>

//                             {/* Lecture Details Grid */}
//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                               {lecture.duration && (
//                                 <div className="flex items-center gap-3">
//                                   <Clock size={18} className="text-gray-600" />
//                                   <div>
//                                     <p className="text-xs text-gray-500">Duration</p>
//                                     <p className="font-medium">{lecture.duration}</p>
//                                   </div>
//                                 </div>
//                               )}

//                               {/* === VIDEO BUTTON === */}
//                               {(lecture.video || lecture.videoUrl) && (
//                                 canAccess ? (
//                                   <button
//                                     type="button"
//                                     onClick={() => {
//                                       const videoUrl = getMediaUrl(lecture.videoUrl || lecture.video, 'video');
//                                       if (!videoUrl) {
//                                         toast.error("Video is not ready yet.");
//                                         return;
//                                       }
//                                       setMediaModal({
//                                         open: true,
//                                         type: "video",
//                                         url: videoUrl,
//                                         title: getLocalized(lecture.title, "Lecture Video"),   // ← Using lecture title
//                                       });
//                                     }}
//                                     className="flex items-center gap-3 cursor-pointer text-left hover:text-green-700 transition-colors"
//                                   >
//                                     <Video size={18} className="text-green-700" />
//                                     <div>
//                                       <p className="text-xs text-gray-500">Video</p>
//                                       <p className="font-medium text-green-700">Watch Now</p>
//                                     </div>
//                                   </button>
//                                 ) : (
//                                   <div className="flex items-center gap-3 opacity-60 cursor-not-allowed">
//                                     <Video size={18} className="text-gray-400" />
//                                     <div>
//                                       <p className="text-xs text-gray-500">Video</p>
//                                       <p className="font-medium text-gray-400">Locked</p>
//                                     </div>
//                                     <Lock size={14} className="text-gray-400" />
//                                   </div>
//                                 )
//                               )}

//                               {/* === PDF BUTTON (Multiple Languages) === */}
//                               {(lecture.pdf || lecture.pdfUrl || (lecture.pdfLanguages && lecture.pdfLanguages.length > 0)) && (
//                                 <button
//                                   type="button"
//                                   onClick={() => {
//                                     const preferredLang =
//                                       lecture.pdfLanguages && lecture.pdfLanguages.length > 0
//                                         ? lecture.pdfLanguages.find((l) => l.lang === language) || lecture.pdfLanguages[0]
//                                         : null;

//                                     const pdfUrl = getMediaUrl(preferredLang?.url || lecture.pdfUrl || lecture.pdf, "pdf");

//                                     if (!pdfUrl) {
//                                       toast.error("PDF not ready yet");
//                                       return;
//                                     }

//                                     openLecturePdf(lecture, canAccess);
//                                   }}
//                                   className="flex items-center gap-3 cursor-pointer text-left hover:text-green-700 transition-colors"
//                                 >
//                                   <FileText size={18} className={canAccess ? "text-green-700" : "text-gray-700"} />
//                                   <div>
//                                     <p className="text-xs text-gray-500">PDF Notes</p>
//                                     <p className={`font-medium ${canAccess ? "text-green-700" : "text-gray-800"}`}>
//                                       {canAccess ? "View PDF" : "Preview PDF"}
//                                     </p>
//                                   </div>
//                                   {!canAccess && <Lock size={14} className="text-gray-400" />}
//                                 </button>
//                               )}
//                               {getExamId(lecture) ? (
//                                 canAccess ? (
//                                   <button
//                                     type="button"
//                                     onClick={() => {
//                                       const examId = getExamId(lecture);
//                                       if (!examId) {
//                                         toast.error(t("lmsCourseDetail.messages.exam_not_ready") || "Exam is not available");
//                                         return;
//                                       }
//                                       if (!user) {
//                                         setShowAuthModal(true);
//                                         return;
//                                       }
//                                       navigate(`/exam/${examId}`);
//                                     }}
//                                     className="flex items-center gap-3 cursor-pointer text-left"
//                                   >
//                                     <Calendar size={18} className="text-green-700" />
//                                     <div>
//                                       <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
//                                       <p className="font-medium text-green-700">{t("admin.exam.start_exam") || "Start Exam"}</p>
//                                     </div>
//                                   </button>
//                                 ) : (
//                                   <button
//                                     type="button"
//                                     onClick={() => {
//                                       if (!user) {
//                                         setShowAuthModal(true);
//                                         return;
//                                       }
//                                       setShowEnrollModal(true);
//                                     }}
//                                     className="flex items-center gap-3 cursor-pointer text-left hover:opacity-80 transition-opacity"
//                                   >
//                                     <Calendar size={18} className="text-yellow-600" />
//                                     <div>
//                                       <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
//                                       <p className="font-medium text-yellow-600">{t("lmsCourseDetail.messages.enroll_to_access") || "Enroll to Access"}</p>
//                                     </div>
//                                     <Lock size={14} className="text-yellow-600" />
//                                   </button>
//                                 )
//                               ) : null}
//                             </div>

//                             {/* Mark Complete Button */}
//                             {isEnrolled && !lectureProgress[lecture._id] && (
//                               <div className="mt-4 pt-4 border-t border-gray-100">
//                                 <button
//                                   onClick={() => markLectureComplete(lecture._id)}
//                                   className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors"
//                                 >
//                                   <CheckCircle2 size={16} />
//                                   Mark as Completed
//                                 </button>
//                               </div>
//                             )}

//                             {lecture.whatsappGroupLink && (
//                               <div className="mt-5">
//                                 {isEnrolled ? (
//                                   <a
//                                     href={lecture.whatsappGroupLink}
//                                     target="_blank"
//                                     rel="noopener noreferrer"
//                                     className="inline-flex items-center gap-2 font-medium underline text-green-700 hover:text-green-900"
//                                   >
//                                     <MessageCircle size={18} />
//                                     {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
//                                   </a>
//                                 ) : (
//                                   <button
//                                     onClick={() => toast.error("Please enroll to join the group")}
//                                     className="inline-flex items-center gap-2 font-medium underline text-gray-400 cursor-not-allowed"
//                                   >
//                                     <MessageCircle size={18} />
//                                     {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
//                                   </button>
//                                 )}
//                               </div>
//                             )}
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-12 text-gray-500 italic">
//                   {t("lmsCourseDetail.messages.no_lectures") || "No lectures added to this course yet."}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Right Sidebar */}
//           <div className="space-y-6">
//             {course.instructor && (
//               <div className="bg-white rounded-2xl p-6 shadow-lg">
//                 <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
//                   <User size={24} className="text-green-700" />
//                   {t("lmsCourseDetail.labels.instructor") || "Instructor"}
//                 </h3>
//                 <div className="flex items-center gap-4 mb-4">
//                   {course.instructor.avatar && (
//                     <img
//                       src={course.instructor.avatar}
//                       alt={getLocalized(course.instructor.name)}
//                       className="w-16 h-16 rounded-full object-cover border-2 border-green-100"
//                     />
//                   )}
//                   <div>
//                     <p className="font-bold text-lg">{getLocalized(course.instructor.name)}</p>
//                     <p className="text-sm text-gray-600">
//                       {getLocalized(course.instructor.designation, '—')}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             )}

//             <div className="bg-gradient-to-br from-green-800 to-green-900 text-white rounded-2xl p-6 shadow-xl">
//               <h3 className="text-xl font-bold mb-6">{t("lmsCourseDetail.sections.course_highlights") || "Course Highlights"}</h3>
//               <ul className="space-y-4 text-sm">
//                 <li className="flex items-center gap-3">
//                   <BookOpen size={20} />
//                   {course.lectures?.length || 0} Lectures
//                 </li>
//                 {course.duration && (
//                   <li className="flex items-center gap-3">
//                     <Clock size={20} /> {course.duration}
//                   </li>
//                 )}
//                 <li className="flex items-center gap-3">
//                   <Tag size={20} />
//                   {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Enrollment Modal */}
//       <AnimatePresence>
//         {showEnrollModal && (
//           <div key="enroll-modal-backdrop" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70">
//             <motion.div
//               key="enroll-modal-content"
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               className="bg-white rounded-3xl w-full max-w-lg overflow-hidden"
//             >
//               <div className="bg-green-900 text-white p-6 flex justify-between items-center">
//                 <h2 className="text-xl font-bold">{t("lmsCourseDetail.messages.complete_enrollment") || "Complete Your Enrollment"}</h2>
//                 <button onClick={() => setShowEnrollModal(false)}>
//                   <X size={24} />
//                 </button>
//               </div>

//               {isSuccess ? (
//                 <div className="p-12 text-center space-y-6">
//                   <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
//                   <h3 className="text-2xl font-bold text-gray-900">{t("lmsCourseDetail.messages.enrollment_sent") || "Enrollment Request Sent!"}</h3>
//                   <p className="text-gray-600">{t("lmsCourseDetail.messages.team_contact") || "Our team will contact you shortly."}</p>
//                   <button
//                     onClick={() => {
//                       setShowEnrollModal(false);
//                       setIsSuccess(false);
//                     }}
//                     className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800"
//                   >
//                     {t("lmsCourseDetail.buttons.close") || "Close"}
//                   </button>
//                 </div>
//               ) : (
//                 <form onSubmit={handleEnrollmentSubmit} className="p-8 space-y-6">
//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.first_name") || "First Name"}</label>
//                       <input
//                         type="text"
//                         name="firstName"
//                         value={formData.firstName}
//                         onChange={handleInputChange}
//                         required
//                         className={`w-full px-4 py-3 border rounded-xl ${serverErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
//                       />
//                       {serverErrors.firstName && (
//                         <p className="text-xs text-red-600 mt-1">{serverErrors.firstName}</p>
//                       )}
//                     </div>
//                     <div>
//                       <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.last_name") || "Last Name"}</label>
//                       <input
//                         type="text"
//                         name="lastName"
//                         value={formData.lastName}
//                         onChange={handleInputChange}
//                         className="w-full px-4 py-3 border border-gray-300 rounded-xl"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.email") || "Email"}</label>
//                     <input
//                       type="email"
//                       name="email"
//                       value={formData.email}
//                       onChange={handleInputChange}
//                       required
//                       className={`w-full px-4 py-3 border rounded-xl ${serverErrors.email ? 'border-red-500' : 'border-gray-300'}`}
//                     />
//                     {serverErrors.email && (
//                       <p className="text-xs text-red-600 mt-1">{serverErrors.email}</p>
//                     )}
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.phone") || "Phone Number"}</label>
//                     <input
//                       type="tel"
//                       name="phone"
//                       value={formData.phone}
//                       onChange={handleInputChange}
//                       required
//                       className={`w-full px-4 py-3 border rounded-xl ${serverErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
//                     />
//                     {serverErrors.phone && (
//                       <p className="text-xs text-red-600 mt-1">{serverErrors.phone}</p>
//                     )}
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={isProcessing}
//                     className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800 disabled:opacity-70 flex items-center justify-center gap-2"
//                   >
//                     {isProcessing ? (
//                       <>
//                         <Loader2 className="w-5 h-5 animate-spin" />
//                         {t("lmsCourseDetail.buttons.processing") || "Processing..."}
//                       </>
//                     ) : (
//                       t("lmsCourseDetail.buttons.confirm_enrollment") || "Confirm Enrollment"
//                     )}
//                   </button>
//                 </form>
//               )}
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* Media Viewer Modal - FIXED & PLAYABLE */}
//       <AnimatePresence mode="wait">
//         {mediaModal.open && (
//           <div
//             className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90"
//             key="media-backdrop"
//           >
//             <motion.div
//               key={`media-content-${mediaModal.type}`}
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               transition={{ duration: 0.2 }}
//               className="bg-white rounded-2xl w-full max-w-[96vw] h-[96vh] flex flex-col overflow-hidden shadow-2xl"
//             >
//               {/* Header */}
//               <div className="bg-green-900 text-white p-4 flex justify-between items-center flex-shrink-0">
//                 <h3 className="text-lg font-bold truncate pr-4">{mediaModal.title}</h3>
//                 <button
//                   onClick={() => {
//                     setMediaModal({
//                       open: false,
//                       type: null,
//                       url: "",
//                       title: "",
//                       storageScope: null,
//                       allowedPages: null,
//                       previewMessage: "",
//                     });
//                     setIsVideoReady(false);
//                   }}
//                   className="p-2 hover:bg-white/10 rounded-xl transition-colors"
//                 >
//                   <X size={24} />
//                 </button>
//               </div>

//               {/* Video Content */}
//               {mediaModal.type === "video" && (
//                 <div className="flex-1 bg-black relative">
//                   {!isVideoReady && (
//                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-20">
//                       <Loader2 className="w-12 h-12 animate-spin text-white" />
//                       <p className="text-white mt-4">Loading video...</p>
//                     </div>
//                   )}

//                   <div className="w-full h-full">
//                     <video
//                       ref={videoRef}
//                       className="video-js vjs-big-play-centered vjs-fill w-full h-full"
//                       controls
//                       playsInline
//                       crossOrigin="anonymous"
//                     />
//                   </div>
//                 </div>
//               )}

//               {/* PDF Content - unchanged */}
//               {mediaModal.type === "pdf" && (
//                 <div className="flex-1 overflow-hidden">
//                   <KindlePdfReader
//                     url={mediaModal.url}
//                     token={getToken()}
//                     title={mediaModal.title || "PDF"}
//                     userKey={user?._id || user?.email || null}
//                     storageScope={mediaModal.storageScope}
//                     allowedPages={mediaModal.allowedPages}
//                     previewMessage={mediaModal.previewMessage}
//                     unlockLabel={canAccess ? "Read full" : user ? "Enroll" : "Login / Enroll"}
//                     onRequestUnlock={() => {
//                       if (canAccess) {
//                         setMediaModal((prev) => ({
//                           ...prev,
//                           allowedPages: null,
//                           previewMessage: "",
//                           title: String(prev?.title || "PDF").replace("Preview PDF", "View PDF"),
//                         }));
//                         return;
//                       }

//                       setMediaModal({
//                         open: false,
//                         type: null,
//                         url: "",
//                         title: "",
//                         storageScope: null,
//                         allowedPages: null,
//                         previewMessage: "",
//                       });

//                       if (!user) {
//                         setShowAuthModal(true);
//                         return;
//                       }
//                       setShowEnrollModal(true);
//                     }}
//                   />
//                 </div>
//               )}
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* Auth Modal */}
//       <AuthModal
//         isOpen={showAuthModal}
//         onClose={() => setShowAuthModal(false)}
//         initialView="login"
//       />
//     </div>
//   );
// };

// export default LMSCourseDetail;









// // // src/pages/LMSCourseDetail.jsx
// // import React, { useState, useEffect, useRef } from 'react';
// // import { useParams, Link, useNavigate } from 'react-router-dom';
// // import api from '../services/api';
// // import {
// //   BookOpen, Clock, FileText, Video, MessageCircle, ChevronRight,
// //   User, Calendar, IndianRupee, Tag, Loader2, CheckCircle2,
// //   AlertCircle, Lock, X
// // } from 'lucide-react';
// // import { useLanguage } from '../context/LanguageContext';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import { useAuth } from '../context/AuthContext';
// // import { toast } from 'react-hot-toast';
// // import videojs from 'video.js';
// // import 'video.js/dist/video-js.css';
// // import AuthModal from '../components/common/AuthModal';
// // import KindlePdfReader from '../components/lms/KindlePdfReader';

// // const LMSCourseDetail = () => {
// //   const { slug } = useParams();
// //   const navigate = useNavigate();
// //   const { t, language } = useLanguage();
// //   const { user } = useAuth();

// //   const [course, setCourse] = useState(null);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);

// //   // Enrollment States
// //   const [isEnrolled, setIsEnrolled] = useState(false);
// //   const [checkingEnrollment, setCheckingEnrollment] = useState(true);
// //   const [showEnrollModal, setShowEnrollModal] = useState(false);
// //   const [isProcessing, setIsProcessing] = useState(false);
// //   const [isSuccess, setIsSuccess] = useState(false);
// //   const [serverErrors, setServerErrors] = useState({});
// //   const [mediaModal, setMediaModal] = useState({
// //     open: false,
// //     type: null,
// //     url: "",
// //     title: "",
// //     storageScope: null,
// //     allowedPages: null,
// //     previewMessage: "",
// //   });
// //   const [isVideoReady, setIsVideoReady] = useState(false);
// //   const [showAuthModal, setShowAuthModal] = useState(false);
// //   const videoRef = useRef(null);
// //   const playerRef = useRef(null);
// //   const originalVideojsXhrRef = useRef(null);

// //   // Progress tracking states
// //   const [enrollmentData, setEnrollmentData] = useState(null);
// //   const [lectureProgress, setLectureProgress] = useState({});
// //   const [overallProgress, setOverallProgress] = useState(0);

// //   const [formData, setFormData] = useState({
// //     firstName: "",
// //     lastName: "",
// //     email: "",
// //     phone: "+91 ",
// //   });

// //   // Strong & Consistent getLocalized (same as LmsCourses)
// //   const getLocalized = (obj, fallback = "—") => {
// //     if (!obj) return fallback;
// //     if (typeof obj === 'string') return obj;

// //     if (typeof obj === 'object' && obj !== null) {
// //       return obj[language] ||
// //              obj.en ||
// //              obj.hi ||
// //              obj.gu ||
// //              Object.values(obj).find(v => typeof v === 'string' && v.trim().length > 1) ||
// //              fallback;
// //     }
// //     return String(obj);
// //   };

// //   const getExamId = (lecture) => {
// //     if (!lecture) return null;
// //     return lecture.exam?._id || lecture.exam || null;
// //   };

// //   const getToken = () => localStorage.getItem('token') || localStorage.getItem('authToken');

// //   const getHeaders = () => ({
// //     'Authorization': getToken() ? `Bearer ${getToken()}` : '',
// //     'Content-Type': 'application/json',
// //     'Accept-Language': language,
// //   });

// // const getMediaUrl = (mediaField, type = 'video') => {
// //   if (!mediaField) return null;

// //   // Priority 1: If we already have a full URL (videoUrl or pdfUrl)
// //   if (typeof mediaField === 'string' &&
// //       (mediaField.includes('/uploads/') || mediaField.startsWith('http'))) {
// //     return mediaField.startsWith('http')
// //       ? mediaField
// //       : `${import.meta.env.VITE_API_URL}${mediaField.startsWith('/') ? '' : '/'}${mediaField}`;
// //   }

// //   // Priority 2: If it's a direct URL string
// //   if (typeof mediaField === 'string' && mediaField.startsWith('http')) {
// //     return mediaField;
// //   }

// //   // Priority 3: If we have videoUrl or pdfUrl in the lecture object
// //   if (type === 'video' && mediaField.videoUrl) {
// //     return getMediaUrl(mediaField.videoUrl, 'video');
// //   }
// //   if (type === 'pdf' && mediaField.pdfUrl) {
// //     return getMediaUrl(mediaField.pdfUrl, 'pdf');
// //   }

// //   // Fallback: If it's just an ID (old format)
// //   if (typeof mediaField === 'string' && /^[a-f0-9]{24}$/i.test(mediaField)) {
// //     console.warn(`Received only ID for ${type}: ${mediaField}. Using videoUrl/pdfUrl if available.`);
// //     return null; // We cannot build URL from ID alone
// //   }

// //   return null;
// // };

// //  // Video.js Initialization
// // useEffect(() => {
// //   if (!mediaModal.open || mediaModal.type !== "video" || !mediaModal.url || !videoRef.current) {
// //     setIsVideoReady(false);
// //     return;
// //   }

// //   let player = null;

// //   const initVideo = async () => {
// //     const token = getToken() || '';

// //     // Override xhr for auth
// //     if (!originalVideojsXhrRef.current) originalVideojsXhrRef.current = videojs.xhr;
// //     const originalXhr = originalVideojsXhrRef.current;
// //     videojs.xhr = function(options, callback) {
// //       if (!options.headers) options.headers = {};
// //       if (token) options.headers.Authorization = `Bearer ${token}`;
// //       return originalXhr.call(this, options, callback);
// //     };

// //     try {
// //       player = videojs(videoRef.current, {
// //         controls: true,
// //         autoplay: false,
// //         preload: 'auto',
// //         fluid: false,
// //         responsive: true,
// //         fill: true,
// //         sources: [{
// //           src: mediaModal.url,
// //           type: 'application/x-mpegURL'
// //         }]
// //       });

// //       playerRef.current = player;
// //       player.addClass('vjs-fill');
// //       try {
// //         player.el().style.width = '100%';
// //         player.el().style.height = '100%';
// //       } catch {
// //         // ignore
// //       }

// //       player.on('canplay', () => setIsVideoReady(true));
// //       player.on('playing', () => setIsVideoReady(true));
// //       player.on('error', (err) => {
// //         console.error("Video.js error:", err);
// //         toast.error("Failed to load video. Please try again.");
// //       });

// //       // Auto-play after ready (optional but recommended for better UX)
// //       player.ready(() => {
// //         setTimeout(() => {
// //           if (player) player.play().catch(() => {});
// //         }, 800);
// //       });

// //     } catch (err) {
// //       console.error("Failed to initialize video.js:", err);
// //     }
// //   };

// //   initVideo();

// //   // Cleanup
// //   return () => {
// //     if (playerRef.current) {
// //       playerRef.current.dispose();
// //       playerRef.current = null;
// //     }
// //     setIsVideoReady(false);
// //     if (originalVideojsXhrRef.current) videojs.xhr = originalVideojsXhrRef.current;
// //   };
// // }, [mediaModal.open, mediaModal.type, mediaModal.url]);

// //   // Fetch Course by Slug
// //   useEffect(() => {
// //     const fetchCourse = async () => {
// //       if (!slug) {
// //         setError("No course slug provided");
// //         setLoading(false);
// //         return;
// //       }

// //       try {
// //         setLoading(true);
// //         setError(null);

// //         const res = await api.get(`/site/courses/${slug}`, { headers: getHeaders() });
// //         const courseData = res.data.data || res.data;
// //         setCourse(courseData);
// //       } catch (err) {
// //         console.error("Course fetch error:", err);
// //         setError("Failed to load course details. Please try again later.");
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     fetchCourse();
// //   }, [slug]);

// //   // Check Enrollment Status
// //   useEffect(() => {
// //     const checkEnrollmentStatus = async () => {
// //       if (!user || !course?._id) {
// //         setIsEnrolled(false);
// //         setEnrollmentData(null);
// //         setCheckingEnrollment(false);
// //         return;
// //       }

// //       try {
// //         const res = await api.get('/site/enrollments/my-enrollments', { headers: getHeaders() });
// //         const myEnrollments = res.data.data || [];

// //         const found = myEnrollments.find(item =>
// //           ((item.item?._id && String(item.item._id) === String(course._id)) || item.item?.slug === slug) &&
// //           item.status === 'active'
// //         );

// //         // isEnrolled should only be true if there's an actual enrollment record
// //         // Free courses don't auto-enroll, they just have access via canAccess logic
// //         setIsEnrolled(!!found);
// //         setEnrollmentData(found);

// //         if (found) {
// //           // Fetch detailed progress
// //           await fetchEnrollmentProgress(found._id);
// //         }
// //       } catch (err) {
// //         console.error("Enrollment check failed", err);
// //       } finally {
// //         setCheckingEnrollment(false);
// //       }
// //     };

// //     checkEnrollmentStatus();
// //   }, [course?._id, slug, user]);

// //   // Fetch enrollment progress
// //   const fetchEnrollmentProgress = async (enrollmentId) => {
// //     try {
// //       const res = await api.get(`/site/enrollments/${enrollmentId}/progress`, { headers: getHeaders() });
// //       const progressData = res.data.data;

// //       setOverallProgress(progressData.progress || 0);

// //       // Create lookup map for completed lectures
// //       const progressMap = {};
// //       progressData.lectures.forEach(lecture => {
// //         progressMap[lecture._id] = lecture.isCompleted;
// //       });
// //       setLectureProgress(progressMap);
// //     } catch (err) {
// //       console.error("Progress fetch failed", err);
// //     }
// //   };

// //   // Mark lecture as complete
// //   const markLectureComplete = async (lectureId) => {
// //     if (!enrollmentData) return;

// //     try {
// //       const res = await api.post('/site/enrollments/mark-lecture-complete', {
// //         enrollmentId: enrollmentData._id,
// //         lectureId: lectureId
// //       }, { headers: getHeaders() });

// //       if (res.data.success) {
// //         toast.success('Lecture marked as completed!');
// //         setOverallProgress(res.data.progress);
// //         setLectureProgress(prev => ({
// //           ...prev,
// //           [lectureId]: true
// //         }));
// //       }
// //     } catch (err) {
// //       console.error("Mark complete failed", err);
// //       toast.error('Failed to mark lecture complete');
// //     }
// //   };

// //   // Auto-fill form
// //   useEffect(() => {
// //     if (user) {
// //       setFormData({
// //         firstName: user.firstName || "",
// //         lastName: user.lastName || "",
// //         email: user.email || "",
// //         phone: user.phone || "+91 ",
// //       });
// //     }
// //   }, [user]);

// //   const handleEnrollClick = () => {
// //     if (!user) {
// //       setShowAuthModal(true);
// //       return;
// //     }
// //     setShowEnrollModal(true);
// //   };

// //   const handleInputChange = (e) => {
// //     const { name, value } = e.target;
// //     setFormData(prev => ({ ...prev, [name]: value }));

// //     if (serverErrors[name]) {
// //       setServerErrors(prev => {
// //         const updated = { ...prev };
// //         delete updated[name];
// //         return updated;
// //       });
// //     }
// //   };

// //   const loadCashfree = async () => {
// //     if (window.Cashfree) return window.Cashfree;
// //     return new Promise((resolve) => {
// //       const script = document.createElement("script");
// //       script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
// //       script.onload = () => resolve(window.Cashfree);
// //       script.onerror = () => resolve(null);
// //       document.body.appendChild(script);
// //     });
// //   };

// //   // Safe Enrollment Submit
// //   const handleEnrollmentSubmit = async (e) => {
// //     e.preventDefault();
// //     if (!course) return;

// //     const clientErrors = {};
// //     const trimmedFirstName = String(formData.firstName || "").trim();
// //     const trimmedEmail = String(formData.email || "").trim();
// //     const rawPhone = String(formData.phone || "").trim();
// //     const phoneDigits = rawPhone.replace(/\D/g, "");
// //     const localPhoneDigits = phoneDigits.startsWith("91") ? phoneDigits.slice(2) : phoneDigits;

// //     if (!trimmedFirstName) clientErrors.firstName = "First name is required";
// //     if (!trimmedEmail) clientErrors.email = "Email is required";
// //     if (!rawPhone || localPhoneDigits.length < 10) {
// //       clientErrors.phone = "Phone number is required";
// //     }

// //     if (Object.keys(clientErrors).length > 0) {
// //       setServerErrors(clientErrors);
// //       toast.error("Please fill required fields");
// //       return;
// //     }

// //     setIsProcessing(true);
// //     setServerErrors({});

// //     try {
// //       let finalTitle = getLocalized(course.title, "Untitled Course");
// //       const finalPrice = Number(course.discountedPrice || course.price || 0);
// //       const customerInfo = {
// //         firstName: String(formData.firstName || "").trim(),
// //         lastName: String(formData.lastName || "").trim(),
// //         email: String(formData.email || "").trim(),
// //         phone: String(formData.phone || "").trim(),
// //       };

// //       const payload = {
// //         itemId: String(course._id),
// //         itemType: "course",
// //         title: finalTitle,
// //         price: finalPrice,
// //         customerInfo,
// //         note: `LMS Course Enrollment: ${finalTitle}`
// //       };

// //       if (finalPrice > 0) {
// //         const response = await api.post('/site/shopify/draft-orders', {
// //           ...payload,
// //           initiateCashfree: true,
// //         }, {
// //           headers: getHeaders()
// //         });

// //         if (!response.data?.success) {
// //           toast.error(response.data?.message || "Failed to initiate payment");
// //           return;
// //         }

// //         const { paymentSessionId, cashfreeOrderId, draftOrderId, enrollmentId } = response.data;
// //         if (!paymentSessionId) {
// //           toast.error(response.data?.message || "Payment session id is missing.");
// //           return;
// //         }

// //         const CashfreeInit = await loadCashfree();
// //         if (!CashfreeInit) {
// //           toast.error("Failed to load Cashfree SDK");
// //           return;
// //         }

// //         const cashfree = CashfreeInit({
// //           mode: "sandbox",
// //         });

// //         await cashfree.checkout({
// //           paymentSessionId,
// //           redirectTarget: "_modal",
// //         }).then(async (result) => {
// //           if (result.error) {
// //             toast.error(result.error.message || "Payment Failed");
// //             return;
// //           }

// //           if (result.paymentDetails) {
// //             const verifyRes = await api.post('/site/shopify/cashfree/verify', {
// //               order_id: cashfreeOrderId,
// //               draftOrderId,
// //             }, {
// //               headers: getHeaders()
// //             });

// //             if (verifyRes.data?.success) {
// //               const successOrder = {
// //                 ...verifyRes.data,
// //                 success: true,
// //                 total_amount: finalPrice,
// //                 paymentMethod: "online",
// //                 itemType: "course",
// //                 orderType: "course",
// //                 title: finalTitle,
// //                 courseSlug: slug,
// //                 enrollmentId,
// //               };

// //               setIsSuccess(true);
// //               setIsEnrolled(true);
// //               toast.success("Payment successful! Course enrolled.");
// //               try {
// //                 localStorage.setItem("last_checkout_success", JSON.stringify(successOrder));
// //               } catch {}
// //               navigate("/checkout-success", {
// //                 state: {
// //                   order: successOrder,
// //                 },
// //               });
// //             } else {
// //               toast.error("Payment verification failed");
// //             }
// //           }
// //         });

// //         return;
// //       }

// //       const response = await api.post('/site/shopify/draft-orders', payload, {
// //         headers: getHeaders()
// //       });

// //       if (response.data?.success) {
// //         setIsSuccess(true);
// //         setIsEnrolled(true);
// //         toast.success("Enrollment request sent successfully!");
// //         setTimeout(() => {
// //           window.location.reload();
// //         }, 800);
// //       } else {
// //         toast.error(response.data?.message || "Enrollment failed");
// //       }
// //     } catch (err) {
// //       console.error("Enrollment Error:", err);
// //       if (err.response?.data?.errors) {
// //         setServerErrors(err.response.data.errors);
// //       }
// //       toast.error(err.response?.data?.message || "Failed to enroll. Please try again.");
// //     } finally {
// //       setIsProcessing(false);
// //     }
// //   };

// //   if (loading || checkingEnrollment) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-700"></div>
// //       </div>
// //     );
// //   }

// //   if (error || !course) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //         <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
// //           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
// //           <h2 className="text-2xl font-bold text-gray-800 mb-4">{t("lmsCourseDetail.messages.oops") || "Oops!"}</h2>
// //           <p className="text-gray-600">{error || t("lmsCourseDetail.messages.course_not_found") || "Course not found"}</p>
// //           <Link
// //             to="/lms-courses"
// //             className="mt-6 inline-block px-6 py-3 bg-green-900 text-white rounded-xl font-medium hover:bg-green-800"
// //           >
// //             {t("lmsCourseDetail.messages.back_to_courses") || "Back to Courses"}
// //           </Link>
// //         </div>
// //       </div>
// //     );
// //   }

// //   const canAccess = isEnrolled;

// //   return (
// //     <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
// //       <div className="max-w-7xl mx-auto">
// //         {/* Breadcrumb */}
// //         <nav className="flex mb-6 text-sm text-gray-500">
// //           <Link to="/lms-courses" className="hover:text-green-700">{t("lmsCourseDetail.breadcrumb.all_courses") || "All Courses"}</Link>
// //           <ChevronRight className="mx-2 h-4 w-4 mt-0.5" />
// //           <span className="text-gray-900 font-medium truncate">
// //             {getLocalized(course.title)}
// //           </span>
// //         </nav>

// //         {/* Course Header */}
// //         <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
// //           <div className="md:flex">
// //             {/* Thumbnail */}
// //             <div className="md:w-2/5 lg:w-1/3">
// //               <img
// //                 src={`${import.meta.env.VITE_API_URL}/uploads/thumbnails/${course.thumbnail}`}
// //                 alt={getLocalized(course.title)}
// //                 className="w-full h-64 md:h-full object-cover"
// //                 onError={(e) => { e.target.src = "/placeholder-course.jpg"; }}
// //               />
// //             </div>

// //             {/* Info */}
// //             <div className="p-8 md:p-10 flex-1">
// //               <div className="flex flex-wrap gap-3 mb-4">
// //                 {course.category?.name && (
// //                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
// //                     <Tag size={14} className="mr-1" />
// //                     {course.category.name}
// //                   </span>
// //                 )}
// //                 <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
// //                   {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
// //                 </span>
// //                 <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-900">
// //                   {course.language || t("lmsCourseDetail.tags.english") || 'English'}
// //                 </span>
// //                 {isEnrolled && (
// //                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
// //                     <CheckCircle2 size={14} className="mr-1" /> Enrolled
// //                   </span>
// //                 )}
// //               </div>

// //               <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
// //                 {getLocalized(course.title, "Untitled Course")}
// //               </h1>

// //               {course.subtitle && (
// //                 <p className="text-xl text-gray-600 mb-6 font-medium">
// //                   {getLocalized(course.subtitle)}
// //                 </p>
// //               )}

// //               <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
// //                 <div className="flex items-center">
// //                   <Clock size={20} className="text-green-700 mr-3" />
// //                   <div>
// //                     <p className="text-xs text-gray-500 uppercase font-bold">Duration</p>
// //                     <p className="font-bold">{course.duration || 'N/A'}</p>
// //                   </div>
// //                 </div>

// //                 <div className="flex items-center">
// //                   <IndianRupee size={20} className="text-green-700 mr-3" />
// //                   <div>
// //                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.price") || "Price"}</p>
// //                    <p className="font-bold">
// //   {Number(course.discountedPrice || 0) === 0 || Number(course.price || 0) === 0 ? (
// //     "Free"
// //   ) : course.discountedPrice && course.discountedPrice < course.price ? (
// //     <>
// //       <span className="line-through text-gray-400 mr-2">
// //         ₹{course.price}
// //       </span>
// //       <span className="text-green-700">
// //         ₹{course.discountedPrice}
// //       </span>
// //     </>
// //   ) : (
// //     `₹${course.price}`
// //   )}
// // </p>
// //                   </div>
// //                 </div>

// //                 <div className="flex items-center">
// //                   <User size={20} className="text-green-700 mr-3" />
// //                   <div>
// //                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.sections.instructor") || "Instructor"}</p>
// //                     <p className="font-bold">
// //                       {getLocalized(course.instructor?.name, 'N/A')}
// //                     </p>
// //                   </div>
// //                 </div>

// //                 <div className="flex items-center">
// //                   <Calendar size={20} className="text-green-700 mr-3" />
// //                   <div>
// //                     <p className="text-xs text-gray-500 uppercase font-bold">{t("lmsCourseDetail.labels.updated") || "Updated"}</p>
// //                     <p className="font-bold">
// //                       {new Date(course.updatedAt).toLocaleDateString()}
// //                     </p>
// //                   </div>
// //                 </div>
// //               </div>

// //               {!isEnrolled ? (
// //                 <button
// //                   onClick={handleEnrollClick}
// //                   className="w-full py-4 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold text-lg transition shadow-lg"
// //                 >
// //                   {t("lmsCourseDetail.buttons.enroll_now") || "Enroll Now"}
// //                 </button>
// //               ) : (
// //                 <div className="w-full py-4 bg-green-100 text-green-700 rounded-2xl font-bold text-center border border-green-200">
// //                   ✅ {t("lmsCourseDetail.buttons.already_enrolled") || "Already Enrolled"}
// //                 </div>
// //               )}

// //               {/* Progress Bar - Show only if enrolled */}
// //               {isEnrolled && (
// //                 <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mt-5">
// //                   <div className="flex items-center justify-between mb-3">
// //                     <h3 className="text-lg font-bold text-gray-900">{t("courseProgress.title") || "Your Progress"}</h3>
// //                     <span className="text-sm font-medium text-gray-600">{overallProgress}% {t("courseProgress.complete") || "Complete"}</span>
// //                   </div>
// //                   <div className="w-full bg-gray-200 rounded-full h-3">
// //                     <div
// //                       className="bg-green-600 h-3 rounded-full transition-all duration-300"
// //                       style={{ width: `${overallProgress}%` }}
// //                     ></div>
// //                   </div>
// //                   <p className="text-xs text-gray-500 mt-2">
// //                     {t("courseProgress.message") || "Keep learning to complete this course!"}
// //                   </p>
// //                 </div>
// //               )}
// //             </div>
// //           </div>
// //         </div>

// //         {/* Main Content */}
// //         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
// //           {/* Left - Description & Lectures */}
// //           <div className="lg:col-span-2 space-y-8">
// //             {/* Description */}
// //             <div className="bg-white rounded-2xl p-8 shadow-lg">
// //             <h2 className="text-2xl font-black mb-6 text-gray-900">{t("lmsCourseDetail.sections.about_course") || "About This Course"}</h2>
// //               <div className="prose max-w-none text-gray-700 leading-relaxed">
// //                 {getLocalized(course.description, t("Courses.noDescription") || "No description available.")}
// //               </div>
// //             </div>

// //             {/* Lectures */}
// //            <div className="bg-white rounded-2xl p-8 shadow-lg">
// //   <h2 className="text-2xl font-black mb-6 text-gray-900 flex items-center gap-3">
// //     <BookOpen size={28} className="text-green-700" />
// //     {t("lmsCourseDetail.sections.course_content") || "Course Content"}
// //   </h2>

// //   {((course.lectures && course.lectures.length > 0) ||
// //     (course.sections && course.sections.length > 0)) ? (
// //     <div className="space-y-6">
// //       {((course.lectures && course.lectures.length > 0)
// //         ? [{ title: { en: 'Lectures' }, lectures: course.lectures }]
// //         : (course.sections || [])
// //       ).map((section, sIdx) => (
// //         <div key={`section-${sIdx}`} className="space-y-4">
// //           <h3 className="text-xl font-bold text-gray-900">
// //             {getLocalized(section.title, `Section ${sIdx + 1}`)}
// //           </h3>

// //           <div className="space-y-4">
// //             {(section.lectures || []).map((lecture, idx) => (
// //               <div
// //                 key={lecture._id || `${sIdx}-${idx}`}
// //                 className="border border-gray-200 rounded-xl p-6 hover:border-green-300 transition-all bg-gray-50/50"
// //               >
// //                 {/* Lecture Title */}
// //                 <div className="flex justify-between items-start mb-5">
// //                   <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3">
// //                     <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-900 font-black text-sm">
// //                       {idx + 1}
// //                     </span>
// //                     {getLocalized(lecture.title, "Untitled Lecture")}
// //                   </h3>

// //                   <div className="flex items-center gap-2">
// //                     {lecture.isActive && (
// //                       <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
// //                         Active
// //                       </span>
// //                     )}
// //                     {canAccess && lectureProgress[lecture._id] && (
// //                       <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold flex items-center gap-1">
// //                         <CheckCircle2 size={12} /> Completed
// //                       </span>
// //                     )}
// //                   </div>
// //                 </div>

// //                 {/* Lecture Details Grid */}
// //                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// //                   {lecture.duration && (
// //                     <div className="flex items-center gap-3">
// //                       <Clock size={18} className="text-gray-600" />
// //                       <div>
// //                         <p className="text-xs text-gray-500">Duration</p>
// //                         <p className="font-medium">{lecture.duration}</p>
// //                       </div>
// //                     </div>
// //                   )}

// //                   {/* === VIDEO BUTTON === */}
// //                   {(lecture.video || lecture.videoUrl) && (
// //                     canAccess ? (
// //                       <button
// //                         type="button"
// //                         onClick={() => {
// //                           const videoUrl = getMediaUrl(lecture.videoUrl || lecture.video, 'video');
// //                           if (!videoUrl) {
// //                             toast.error("Video is not ready yet.");
// //                             return;
// //                           }
// //                           setMediaModal({
// //                             open: true,
// //                             type: "video",
// //                             url: videoUrl,
// //                             title: getLocalized(lecture.title, "Lecture Video"),   // ← Using lecture title
// //                           });
// //                         }}
// //                         className="flex items-center gap-3 cursor-pointer text-left hover:text-green-700 transition-colors"
// //                       >
// //                         <Video size={18} className="text-green-700" />
// //                         <div>
// //                           <p className="text-xs text-gray-500">Video</p>
// //                           <p className="font-medium text-green-700">Watch Now</p>
// //                         </div>
// //                       </button>
// //                     ) : (
// //                       <div className="flex items-center gap-3 opacity-60 cursor-not-allowed">
// //                         <Video size={18} className="text-gray-400" />
// //                         <div>
// //                           <p className="text-xs text-gray-500">Video</p>
// //                           <p className="font-medium text-gray-400">Locked</p>
// //                         </div>
// //                         <Lock size={14} className="text-gray-400" />
// //                       </div>
// //                     )
// //                   )}

// //                 {/* === PDF BUTTON (Multiple Languages) === */}
// // {(lecture.pdf || lecture.pdfUrl || (lecture.pdfLanguages && lecture.pdfLanguages.length > 0)) && (
// //   <button
// //     type="button"
// //     onClick={() => {
// //       const preferredLang =
// //         lecture.pdfLanguages && lecture.pdfLanguages.length > 0
// //           ? lecture.pdfLanguages.find((l) => l.lang === language) || lecture.pdfLanguages[0]
// //           : null;

// //       const pdfUrl = getMediaUrl(preferredLang?.url || lecture.pdfUrl || lecture.pdf, "pdf");

// //       if (!pdfUrl) {
// //         toast.error("PDF not ready yet");
// //         return;
// //       }

// //       setMediaModal({
// //         open: true,
// //         type: "pdf",
// //         url: pdfUrl,
// //         title: `${getLocalized(lecture.title)} - ${!canAccess ? "Preview PDF" : "View PDF"}`,
// //         storageScope: `${course?._id || slug}:${lecture._id}`,
// //         allowedPages: !canAccess ? [1, 2, "last"] : null,
// //         previewMessage: !canAccess
// //           ? user
// //             ? "Enroll to unlock full PDF (only first, index & last page are available)."
// //             : "Login & enroll to unlock full PDF (only first, index & last page are available)."
// //           : "",
// //       });
// //     }}
// //     className="flex items-center gap-3 cursor-pointer text-left hover:text-green-700 transition-colors"
// //   >
// //     <FileText size={18} className={canAccess ? "text-green-700" : "text-gray-700"} />
// //     <div>
// //       <p className="text-xs text-gray-500">PDF Notes</p>
// //       <p className={`font-medium ${canAccess ? "text-green-700" : "text-gray-800"}`}>
// //         {canAccess ? "View PDF" : "Preview PDF"}
// //       </p>
// //     </div>
// //     {!canAccess && <Lock size={14} className="text-gray-400" />}
// //   </button>
// // )}
// //                         {getExamId(lecture) ? (
// //                           canAccess ? (
// //                             <button
// //                               type="button"
// //                               onClick={() => {
// //                                 const examId = getExamId(lecture);
// //                                 if (!examId) {
// //                                   toast.error(t("lmsCourseDetail.messages.exam_not_ready") || "Exam is not available");
// //                                   return;
// //                                 }
// //                                 if (!user) {
// //                                   setShowAuthModal(true);
// //                                   return;
// //                                 }
// //                                 navigate(`/exam/${examId}`);
// //                               }}
// //                               className="flex items-center gap-3 cursor-pointer text-left"
// //                             >
// //                               <Calendar size={18} className="text-green-700" />
// //                               <div>
// //                                 <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
// //                                 <p className="font-medium text-green-700">{t("admin.exam.start_exam") || "Start Exam"}</p>
// //                               </div>
// //                             </button>
// //                           ) : (
// //                             <button
// //                               type="button"
// //                               onClick={() => {
// //                                 if (!user) {
// //                                   setShowAuthModal(true);
// //                                   return;
// //                                 }
// //                                 setShowEnrollModal(true);
// //                               }}
// //                               className="flex items-center gap-3 cursor-pointer text-left hover:opacity-80 transition-opacity"
// //                             >
// //                               <Calendar size={18} className="text-yellow-600" />
// //                               <div>
// //                                 <p className="text-xs text-gray-500">{t("admin.exam.title") || "Exam"}</p>
// //                                 <p className="font-medium text-yellow-600">{t("lmsCourseDetail.messages.enroll_to_access") || "Enroll to Access"}</p>
// //                               </div>
// //                               <Lock size={14} className="text-yellow-600" />
// //                             </button>
// //                           )
// //                         ) : null}
// //                       </div>

// //                       {/* Mark Complete Button */}
// //                       {isEnrolled && !lectureProgress[lecture._id] && (
// //                         <div className="mt-4 pt-4 border-t border-gray-100">
// //                           <button
// //                             onClick={() => markLectureComplete(lecture._id)}
// //                             className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors"
// //                           >
// //                             <CheckCircle2 size={16} />
// //                             Mark as Completed
// //                           </button>
// //                         </div>
// //                       )}

// //                       {lecture.whatsappGroupLink && (
// //                         <div className="mt-5">
// //                           {isEnrolled ? (
// //                             <a
// //                               href={lecture.whatsappGroupLink}
// //                               target="_blank"
// //                               rel="noopener noreferrer"
// //                               className="inline-flex items-center gap-2 font-medium underline text-green-700 hover:text-green-900"
// //                             >
// //                               <MessageCircle size={18} />
// //                               {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
// //                             </a>
// //                           ) : (
// //                             <button
// //                               onClick={() => toast.error("Please enroll to join the group")}
// //                               className="inline-flex items-center gap-2 font-medium underline text-gray-400 cursor-not-allowed"
// //                             >
// //                               <MessageCircle size={18} />
// //                               {t("lmsCourseDetail.buttons.join_whatsapp") || "Join WhatsApp Group"}
// //                             </button>
// //                           )}
// //                         </div>
// //                       )}
// //                     </div>
// //                         ))}
// //                       </div>
// //                     </div>
// //                   ))}
// //                 </div>
// //               ) : (
// //                 <div className="text-center py-12 text-gray-500 italic">
// //                   {t("lmsCourseDetail.messages.no_lectures") || "No lectures added to this course yet."}
// //                 </div>
// //               )}
// //             </div>
// //           </div>

// //           {/* Right Sidebar */}
// //           <div className="space-y-6">
// //             {course.instructor && (
// //               <div className="bg-white rounded-2xl p-6 shadow-lg">
// //                 <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
// //                   <User size={24} className="text-green-700" />
// //                   {t("lmsCourseDetail.labels.instructor") || "Instructor"}
// //                 </h3>
// //                 <div className="flex items-center gap-4 mb-4">
// //                   {course.instructor.avatar && (
// //                     <img
// //                       src={course.instructor.avatar}
// //                       alt={getLocalized(course.instructor.name)}
// //                       className="w-16 h-16 rounded-full object-cover border-2 border-green-100"
// //                     />
// //                   )}
// //                   <div>
// //                     <p className="font-bold text-lg">{getLocalized(course.instructor.name)}</p>
// //                     <p className="text-sm text-gray-600">
// //                       {getLocalized(course.instructor.designation, '—')}
// //                     </p>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}

// //             <div className="bg-gradient-to-br from-green-800 to-green-900 text-white rounded-2xl p-6 shadow-xl">
// //               <h3 className="text-xl font-bold mb-6">{t("lmsCourseDetail.sections.course_highlights") || "Course Highlights"}</h3>
// //               <ul className="space-y-4 text-sm">
// //                 <li className="flex items-center gap-3">
// //                   <BookOpen size={20} />
// //                   {course.lectures?.length || 0} Lectures
// //                 </li>
// //                 {course.duration && (
// //                   <li className="flex items-center gap-3">
// //                     <Clock size={20} /> {course.duration}
// //                   </li>
// //                 )}
// //                 <li className="flex items-center gap-3">
// //                   <Tag size={20} />
// //                   {course.level || t("lmsCourseDetail.tags.beginner") || 'Beginner'}
// //                 </li>
// //               </ul>
// //             </div>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Enrollment Modal */}
// //       <AnimatePresence>
// //        {showEnrollModal && (
// //     <div key="enroll-modal-backdrop" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70">
// //       <motion.div
// //         key="enroll-modal-content"
// //         initial={{ opacity: 0, scale: 0.95 }}
// //         animate={{ opacity: 1, scale: 1 }}
// //         exit={{ opacity: 0, scale: 0.95 }}
// //         className="bg-white rounded-3xl w-full max-w-lg overflow-hidden"
// //       >
// //               <div className="bg-green-900 text-white p-6 flex justify-between items-center">
// //                 <h2 className="text-xl font-bold">{t("lmsCourseDetail.messages.complete_enrollment") || "Complete Your Enrollment"}</h2>
// //                 <button onClick={() => setShowEnrollModal(false)}>
// //                   <X size={24} />
// //                 </button>
// //               </div>

// //               {isSuccess ? (
// //                 <div className="p-12 text-center space-y-6">
// //                   <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto" />
// //                   <h3 className="text-2xl font-bold text-gray-900">{t("lmsCourseDetail.messages.enrollment_sent") || "Enrollment Request Sent!"}</h3>
// //                   <p className="text-gray-600">{t("lmsCourseDetail.messages.team_contact") || "Our team will contact you shortly."}</p>
// //                   <button
// //                     onClick={() => {
// //                       setShowEnrollModal(false);
// //                       setIsSuccess(false);
// //                     }}
// //                     className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800"
// //                   >
// //                     {t("lmsCourseDetail.buttons.close") ||"Close"}
// //                   </button>
// //                 </div>
// //               ) : (
// //                 <form onSubmit={handleEnrollmentSubmit} className="p-8 space-y-6">
// //                   <div className="grid grid-cols-2 gap-4">
// //                     <div>
// //                       <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.first_name") || "First Name"}</label>
// //                       <input
// //                         type="text"
// //                         name="firstName"
// //                         value={formData.firstName}
// //                         onChange={handleInputChange}
// //                         required
// //                         className={`w-full px-4 py-3 border rounded-xl ${serverErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
// //                       />
// //                       {serverErrors.firstName && (
// //                         <p className="text-xs text-red-600 mt-1">{serverErrors.firstName}</p>
// //                       )}
// //                     </div>
// //                     <div>
// //                       <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.last_name") || "Last Name"}</label>
// //                       <input
// //                         type="text"
// //                         name="lastName"
// //                         value={formData.lastName}
// //                         onChange={handleInputChange}
// //                         className="w-full px-4 py-3 border border-gray-300 rounded-xl"
// //                       />
// //                     </div>
// //                   </div>

// //                   <div>
// //                     <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.email") || "Email"}</label>
// //                     <input
// //                       type="email"
// //                       name="email"
// //                       value={formData.email}
// //                       onChange={handleInputChange}
// //                       required
// //                       className={`w-full px-4 py-3 border rounded-xl ${serverErrors.email ? 'border-red-500' : 'border-gray-300'}`}
// //                     />
// //                     {serverErrors.email && (
// //                       <p className="text-xs text-red-600 mt-1">{serverErrors.email}</p>
// //                     )}
// //                   </div>

// //                   <div>
// //                     <label className="block text-sm font-medium mb-1">{t("lmsCourseDetail.messages.phone") || "Phone Number"}</label>
// //                     <input
// //                       type="tel"
// //                       name="phone"
// //                       value={formData.phone}
// //                       onChange={handleInputChange}
// //                       required
// //                       className={`w-full px-4 py-3 border rounded-xl ${serverErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
// //                     />
// //                     {serverErrors.phone && (
// //                       <p className="text-xs text-red-600 mt-1">{serverErrors.phone}</p>
// //                     )}
// //                   </div>

// //                   <button
// //                     type="submit"
// //                     disabled={isProcessing}
// //                     className="w-full py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800 disabled:opacity-70 flex items-center justify-center gap-2"
// //                   >
// //                     {isProcessing ? (
// //                       <>
// //                         <Loader2 className="w-5 h-5 animate-spin" />
// //                         {t("lmsCourseDetail.buttons.processing") || "Processing..."}
// //                       </>
// //                     ) : (
// //                       t("lmsCourseDetail.buttons.confirm_enrollment") || "Confirm Enrollment"
// //                     )}
// //                   </button>
// //                 </form>
// //               )}
// //             </motion.div>
// //           </div>
// //         )}
// //       </AnimatePresence>

// // {/* Media Viewer Modal - FIXED & PLAYABLE */}
// // <AnimatePresence mode="wait">
// //   {mediaModal.open && (
// //     <div
// //       className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90"
// //       key="media-backdrop"
// //     >
// //       <motion.div
// //         key={`media-content-${mediaModal.type}`}
// //         initial={{ opacity: 0, scale: 0.95 }}
// //         animate={{ opacity: 1, scale: 1 }}
// //         exit={{ opacity: 0, scale: 0.95 }}
// //         transition={{ duration: 0.2 }}
// //         className="bg-white rounded-2xl w-full max-w-[96vw] h-[96vh] flex flex-col overflow-hidden shadow-2xl"
// //       >
// //         {/* Header */}
// //         <div className="bg-green-900 text-white p-4 flex justify-between items-center flex-shrink-0">
// //           <h3 className="text-lg font-bold truncate pr-4">{mediaModal.title}</h3>
// //           <button
// //             onClick={() => {
// //               setMediaModal({
// //                 open: false,
// //                 type: null,
// //                 url: "",
// //                 title: "",
// //                 storageScope: null,
// //                 allowedPages: null,
// //                 previewMessage: "",
// //               });
// //               setIsVideoReady(false);
// //             }}
// //             className="p-2 hover:bg-white/10 rounded-xl transition-colors"
// //           >
// //             <X size={24} />
// //           </button>
// //         </div>

// //         {/* Video Content */}
// //         {mediaModal.type === "video" && (
// //           <div className="flex-1 bg-black relative">
// //             {!isVideoReady && (
// //               <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-20">
// //                 <Loader2 className="w-12 h-12 animate-spin text-white" />
// //                 <p className="text-white mt-4">Loading video...</p>
// //               </div>
// //             )}

// //             <div className="w-full h-full">
// //               <video
// //                 ref={videoRef}
// //                 className="video-js vjs-big-play-centered vjs-fill w-full h-full"
// //                 controls
// //                 playsInline
// //                 crossOrigin="anonymous"
// //               />
// //             </div>
// //           </div>
// //         )}

// //         {/* PDF Content - unchanged */}
// //         {mediaModal.type === "pdf" && (
// //           <div className="flex-1 overflow-hidden">
// //             <KindlePdfReader
// //               url={mediaModal.url}
// //               token={getToken()}
// //               title={mediaModal.title || "PDF"}
// //               userKey={user?._id || user?.email || null}
// //               storageScope={mediaModal.storageScope}
// //               allowedPages={mediaModal.allowedPages}
// //               previewMessage={mediaModal.previewMessage}
// //               unlockLabel={canAccess ? "Read full" : user ? "Enroll" : "Login / Enroll"}
// //               onRequestUnlock={() => {
// //                 if (canAccess) {
// //                   setMediaModal((prev) => ({
// //                     ...prev,
// //                     allowedPages: null,
// //                     previewMessage: "",
// //                     title: String(prev?.title || "PDF").replace("Preview PDF", "View PDF"),
// //                   }));
// //                   return;
// //                 }

// //                 setMediaModal({
// //                   open: false,
// //                   type: null,
// //                   url: "",
// //                   title: "",
// //                   storageScope: null,
// //                   allowedPages: null,
// //                   previewMessage: "",
// //                 });

// //                 if (!user) {
// //                   setShowAuthModal(true);
// //                   return;
// //                 }
// //                 setShowEnrollModal(true);
// //               }}
// //             />
// //           </div>
// //         )}
// //       </motion.div>
// //     </div>
// //   )}
// // </AnimatePresence>

// //       {/* Auth Modal */}
// //       <AuthModal
// //         isOpen={showAuthModal}
// //         onClose={() => setShowAuthModal(false)}
// //         initialView="login"
// //       />
// //     </div>
// //   );
// // };

// // export default LMSCourseDetail;
