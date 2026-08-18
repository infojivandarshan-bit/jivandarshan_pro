// src/pages/CourseDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Clock,
  BookOpen,
  Users,
  Award,
  IndianRupee,
  Globe,
  CheckCircle,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Enrollment states
  const [enrolling, setEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState(false);
  const [enrollError, setEnrollError] = useState(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get(`/site/courses/${id}`);

        if (res.data?.success && res.data?.data) {
          setCourse(res.data.data);
        } else {
          setError("Course not found");
        }
      } catch (err) {
        console.error("Failed to load course:", err);
        setError("Failed to load course details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  const getThumbnailUrl = (thumbnail) => {
    if (!thumbnail) return 'https://images.unsplash.com/photo-1506126279646-90a0780e2b9b?w=800';
    const base = import.meta.env.VITE_API_URL 
    if (thumbnail.startsWith('http') || thumbnail.startsWith('data:')) return thumbnail;
    return thumbnail.startsWith('/') ? `${base}${thumbnail}` : `${base}/uploads/thumbnails/${thumbnail}`;
  };

  // ──────────────────────────────────────────────
  // Enroll Now Handler – calls your working /site/shopify/draft-orders API
  // ──────────────────────────────────────────────
  const handleEnrollNow = async () => {
    if (!course) return;

    setEnrolling(true);
    setEnrollSuccess(false);
    setEnrollError(null);

    try {
      const payload = {
        itemId: course._id,
        itemType: "course",                     
        title: course.title,
        price: course.discountedPrice || course.price || 0,
        customerInfo: {
          firstName: "Aayushi",                
          lastName: "Patel",
          email: "aayushi.megascale@gmail.com",
          phone: "9974075012"
        },
        note: `User wants to enroll in ${course.title}`
      };

      const response = await api.post('/site/shopify/draft-orders', payload, {
        headers: {
          'Content-Type': 'application/json',
          // Authorization header is automatically added by your api instance (axios interceptor)
        }
      });

      if (response.data?.success) {
        setEnrollSuccess(true);
        // Optional: redirect to success page or dashboard
        // setTimeout(() => navigate('/my-courses'), 2000);
      } else {
        setEnrollError(response.data?.message || "Enrollment failed");
      }
    } catch (err) {
      console.error("Enrollment error:", err);
      setEnrollError(
        err.response?.data?.message ||
        "Failed to create enrollment. Please try again."
      );
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <div className="text-center">
          <Loader2 className="h-16 w-16 text-green-600 animate-spin mx-auto mb-6" />
          <p className="text-xl text-green-800 font-medium">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <div className="text-center max-w-md px-6">
          <BookOpen className="h-20 w-20 text-red-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-green-900 mb-4">Course Not Found</h2>
          <p className="text-gray-700 mb-8">{error || "The course you're looking for doesn't exist or has been removed."}</p>
          <Link
            to="/courses"
            className="inline-flex items-center px-8 py-4 bg-green-700 text-white rounded-2xl font-bold hover:bg-green-800 transition"
          >
            <ArrowLeft className="mr-2" size={20} />
            Back to All Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero / Banner */}
      <div className="relative">
        <div className="h-80 md:h-96 overflow-hidden">
          <img
            src={getThumbnailUrl(course.thumbnail)}
            alt={course.title}
            className="w-full h-full object-cover brightness-75"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 text-white">
          <div className="max-w-6xl mx-auto">
            <Link
              to="/courses"
              className="inline-flex items-center text-green-200 hover:text-white mb-4 group"
            >
              <ArrowLeft className="mr-2 group-hover:-translate-x-1 transition" />
              Back to Courses
            </Link>

            <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
              {course.title}
            </h1>

            {course.subtitle && (
              <p className="text-xl md:text-2xl text-green-100/90 mb-6">
                {course.subtitle}
              </p>
            )}

            <div className="flex flex-wrap gap-6 text-sm md:text-base">
              <div className="flex items-center">
                <Globe className="mr-2" size={20} />
                {course.language || 'English'}
              </div>
              <div className="flex items-center">
                <IndianRupee className="mr-1" size={18} />
                {course.discountedPrice && course.discountedPrice > 0
                  ? `${course.discountedPrice.toLocaleString()}`
                  : course.price > 0
                  ? course.price.toLocaleString()
                  : 'Free'}
                {course.discountedPrice && course.price > 0 && (
                  <span className="ml-2 text-green-200 line-through">
                    ₹{course.price.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-10">
          {/* Left - Main Info */}
          <div className="md:col-span-2 space-y-10">
            <section>
              <h2 className="text-3xl font-black text-green-900 mb-6">What You Will Learn</h2>
              <ul className="space-y-4">
                {course.whatYouWillLearn?.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircle className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                    <span className="text-gray-800">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-3xl font-black text-green-900 mb-6">Description</h2>
              <div className="prose prose-lg max-w-none text-gray-700">
                {course.description || "No detailed description available."}
              </div>
            </section>

            {course.benefits?.length > 0 && (
              <section>
                <h2 className="text-3xl font-black text-green-900 mb-6">Benefits</h2>
                <ul className="space-y-4">
                  {course.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start">
                      <Award className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                      <span className="text-gray-800">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right - Sidebar */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-xl border border-green-100 p-8">
              <div className="text-center mb-8">
                <div className="text-4xl md:text-5xl font-black text-green-800 mb-2">
                  {course.discountedPrice && course.discountedPrice > 0
                    ? `₹${course.discountedPrice.toLocaleString()}`
                    : course.price > 0
                    ? `₹${course.price.toLocaleString()}`
                    : 'Free'}
                </div>
                {course.discountedPrice && course.price > 0 && (
                  <div className="text-gray-500 line-through">
                    ₹{course.price.toLocaleString()}
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────
                  Enroll Now Button + States
              ────────────────────────────────────────────── */}
              {enrollSuccess ? (
                <div className="text-center py-6 bg-green-50 rounded-2xl border border-green-200">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-green-800 mb-2">Enrollment Started!</h3>
                  <p className="text-green-700">
                    Your draft order has been created. Check your email or dashboard.
                  </p>
                  <button
                    onClick={() => navigate('/my-courses')}
                    className="mt-6 px-8 py-3 bg-green-700 text-white rounded-xl font-bold hover:bg-green-800"
                  >
                    Go to My Courses
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleEnrollNow}
                  disabled={enrolling}
                  className={`w-full py-5 rounded-2xl font-bold text-lg transition flex items-center justify-center gap-3
                    ${enrolling 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-700 hover:bg-green-800 text-white'}`}
                >
                  {enrolling ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Enroll Now'
                  )}
                </button>
              )}

              {enrollError && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  <AlertCircle className="inline mr-2 h-5 w-5" />
                  {enrollError}
                </div>
              )}

              <div className="space-y-6 text-sm text-gray-700 mt-8">
                <div className="flex items-center justify-between">
                  <span className="flex items-center"><Globe className="mr-2" size={18} /> Language</span>
                  <span className="font-medium">{course.language || 'English'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center"><Users className="mr-2" size={18} /> Category</span>
                  <span className="font-medium">{course.category?.name || 'General'}</span>
                </div>
              </div>
            </div>

            {course.whoIsThisFor?.length > 0 && (
              <div className="bg-white rounded-3xl shadow-xl border border-green-100 p-8">
                <h3 className="text-2xl font-black text-green-900 mb-6">Who Is This For?</h3>
                <ul className="space-y-3">
                  {course.whoIsThisFor.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="text-green-600 mr-3 mt-1 flex-shrink-0" size={18} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;