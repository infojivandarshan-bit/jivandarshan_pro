// src/pages/student/LmsCourses.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { Clock, ChevronRight, Video, FileText, BookOpen, Award, Users } from 'lucide-react';

const BASE_URL = import.meta.env.VITE_API_URL;
const API_BASE = `${BASE_URL}/api/v1/site`;

const LmsCourses = () => {
  const { language, t } = useLanguage();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem('token');

        const res = await axios.get(`${API_BASE}/courses`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          params: { lang: language },
        });

        if (!res.data.success) {
          throw new Error(res.data.message || t('common.failed_to_load'));
        }

        setCourses(res.data.data || []);
      } catch (err) {
        console.error('Courses fetch error:', err);
        const msg = err.response?.data?.message || err.message || t('common.something_went_wrong');
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [language, t]);

  const getLocalized = (field) => {
    if (!field) return t('common.no_data') || 'N/A';
    if (typeof field === 'string') return field;
    return field[language] || field.en || field.hi || field.gu || 'No translation';
  };

  // FIXED: Navigate using slug instead of _id
  const handleViewCourse = (course) => {
    if (course.slug) {
      navigate(`/lms-courses/${course.slug}`);
    } else {
      // Fallback: use _id if slug is missing
      navigate(`/lms-courses/${course._id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-700"></div>
          <p className="text-gray-600 font-medium">
            {t('common.loading_courses') || 'Loading your courses...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center bg-white p-10 rounded-3xl shadow-2xl max-w-lg w-full">
          <h2 className="text-3xl font-bold text-red-600 mb-4">
            {t("home.workshops.oops") || "Oops!"}
          </h2>
          <p className="text-lg text-gray-700 mb-8">{error}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-green-900 text-white rounded-xl hover:bg-green-800 font-medium"
            >
              {t('common.try_again') || 'Try Again'}
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-8 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 font-medium"
            >
              {t('common.back_to_home') || 'Back to Home'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Hero Section */}
      {/* <div className="bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">
            {t('Courses.available_courses') || 'Professional LMS Courses'}
          </h1>
          <p className="text-xl md:text-2xl text-green-100 max-w-4xl mx-auto leading-relaxed">
            {t('Courses.explore_courses1') || 'Master new skills with our comprehensive online courses. Learn from industry experts with structured video lectures, downloadable resources, and interactive assessments.'}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-green-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="font-medium">Expert Instructors</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="font-medium">Lifetime Access</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="font-medium">Certificate of Completion</span>
            </div>
          </div>
        </div>
      </div> */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
       

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-xl border border-gray-200 max-w-3xl mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen size={32} className="text-gray-400" />
            </div>
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              {t('Courses.no_courses_found') || 'No Courses Available Yet'}
            </h2>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              {t('Courses.no_courses_message') || "We're working hard to bring you amazing courses. Check back soon for new learning opportunities!"}
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-10 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white text-lg font-bold rounded-2xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl"
            >
              {t('common.back_to_home') || 'Explore Other Services'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <div
                key={course._id}
                onClick={() => handleViewCourse(course)}
                className="group bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full cursor-pointer transform hover:-translate-y-3"
              >
                {/* Thumbnail */}
                <div className="relative overflow-hidden">
                  <img
                    src={`${API_BASE.replace('/api/v1/site', '')}/uploads/thumbnails/${course.thumbnail}`}
                    alt={getLocalized(course.title)}
                    className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => (e.target.src = '/placeholder-course.jpg')}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Course Level Badge */}
                  <div className="absolute top-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      course.level === 'beginner' ? 'bg-green-500 text-white' :
                      course.level === 'intermediate' ? 'bg-yellow-500 text-white' :
                      course.level === 'advanced' ? 'bg-red-500 text-white' :
                      'bg-blue-500 text-white'
                    }`}>
                      {course.level || 'All Levels'}
                    </span>
                  </div>

                  {/* Price Badge */}
                  <div className="absolute top-4 right-4">
                    <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className="text-sm font-bold text-gray-900">
                        {Number(course.discountedPrice || 0) === 0 || Number(course.price || 0) === 0 ? (
                          "Free"
                        ) : course.discountedPrice && course.discountedPrice < course.price ? (
                          <>
                            <span className="line-through text-gray-400 mr-1 text-xs">₹{course.price}</span>
                            <span>₹{course.discountedPrice}</span>
                          </>
                        ) : (
                          `₹${course.price}`
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow">
                  {/* Category */}
                  {course.category && (
                    <div className="mb-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {course.category.name || 'Course'}
                      </span>
                    </div>
                  )}

                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-green-700 transition-colors leading-tight">
                    {getLocalized(course.title)}
                  </h2>

                  {course.subtitle && (
                    <p className="text-gray-600 mb-4 line-clamp-2 text-sm md:text-base leading-relaxed">
                      {getLocalized(course.subtitle)}
                    </p>
                  )}

                  {/* Instructor */}
                  {course.instructor && (
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">
                          {course.instructor.name?.[0]?.toUpperCase() || 'I'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {getLocalized(course.instructor.name)}
                        </p>
                        <p className="text-xs text-gray-500">Instructor</p>
                      </div>
                    </div>
                  )}

                  {/* Course Meta */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
                    <span className="flex items-center gap-1.5">
                      <Clock size={16} />
                      <span className="font-medium">{course.duration || 'Self-paced'}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-medium">{course.language || 'English'}</span>
                    </span>
                  </div>

                  {/* Features */}
                  <div className="mb-6">
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700">
                        <Video size={12} className="mr-1" />
                        Video Lectures
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-purple-50 text-purple-700">
                        <FileText size={12} className="mr-1" />
                        Study Materials
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700">
                        <Award size={12} className="mr-1" />
                        Certificate
                      </span>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <div className="mt-auto">
                    <button className="w-full py-4 px-6 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-2xl hover:from-green-700 hover:to-green-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group-hover:shadow-2xl">
                      {t('Courses.view_details') || 'Start Learning'}
                      <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LmsCourses;