// src/pages/Courses.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  BookOpen,
  Clock,
  Search,
  Filter,
  GraduationCap,
  Award,
  ChevronRight,
  Users,
  RefreshCw,
  IndianRupee
} from 'lucide-react';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        // This is your real public endpoint
        const res = await api.get('/site/courses');

        console.log("API response:", res.data);

        if (res.data?.success && Array.isArray(res.data?.data)) {
          setCourses(res.data.data);
        } else {
          setCourses([]);
        }
      } catch (err) {
        console.error("Failed to load courses:", err);
        setError("Failed to load courses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Extract unique categories from courses for the filter
  const categories = React.useMemo(() => {
    const catMap = new Map();

    courses.forEach(course => {
      if (course.category?._id && course.category?.name) {
        catMap.set(course.category._id, course.category.name);
      }
    });

    return Array.from(catMap.entries()).map(([id, name]) => ({
      _id: id,
      name
    }));
  }, [courses]);

  // Filter courses
  const filteredCourses = courses.filter(course => {
    if (!course.isActive) return false;

    const searchLower = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !searchLower ||
      course.title?.toLowerCase().includes(searchLower) ||
      course.subtitle?.toLowerCase().includes(searchLower) ||
      course.description?.toLowerCase().includes(searchLower);

    const matchesCategory =
      !selectedCategory ||
      course.category?._id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getThumbnailUrl = (thumbnail) => {
    if (!thumbnail) return null;

    const baseUrl = import.meta.env.VITE_API_URL 
    // If it's already a full URL
    if (thumbnail.startsWith('http') || thumbnail.startsWith('data:')) {
      return thumbnail;
    }

    // If it's a filename or path
    if (thumbnail.startsWith('/')) {
      return `${baseUrl}${thumbnail}`;
    }

    // Most common case: just filename
    return `${baseUrl}/uploads/thumbnails/${thumbnail}`;
  };

  const formatPrice = (price, discountedPrice) => {
    if (discountedPrice != null && Number(discountedPrice) > 0) {
      return (
        <>
          <IndianRupee size={16} className="inline" />
          {Number(discountedPrice).toLocaleString()}
          {price > 0 && (
            <span className="ml-2 text-xs line-through opacity-60">
              ₹{Number(price).toLocaleString()}
            </span>
          )}
        </>
      );
    }

    if (Number(price) > 0) {
      return (
        <>
          <IndianRupee size={16} className="inline" />
          {Number(price).toLocaleString()}
        </>
      );
    }

    return 'Free';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white pb-16">
      {/* Hero */}
      <div className="bg-gradient-to-br from-green-900 via-green-800 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-28">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-tight">
              Transform Your Life Through Knowledge
            </h1>
            <p className="text-xl md:text-2xl text-green-100/90 mb-10 font-medium">
              Practical Skills • Real-World Projects • Lifetime Access • Certificate on Completion
            </p>
            <div className="flex flex-wrap justify-center gap-5">
              <div className="bg-white/15 backdrop-blur-md px-6 py-3 rounded-2xl text-sm font-bold border border-white/20">
                <GraduationCap className="inline mr-2 h-5 w-5" />
                {courses.length} Courses
              </div>
              <div className="bg-white/15 backdrop-blur-md px-6 py-3 rounded-2xl text-sm font-bold border border-white/20">
                <Users className="inline mr-2 h-5 w-5" />
                10,000+ Happy Learners
              </div>
              <div className="bg-white/15 backdrop-blur-md px-6 py-3 rounded-2xl text-sm font-bold border border-white/20">
                <Award className="inline mr-2 h-5 w-5" />
                Certificate Included
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="max-w-7xl mx-auto px-6 -mt-14 relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-green-100/80 p-7">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="relative flex-1">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-green-600" size={22} />
              <input
                type="text"
                placeholder="Search courses (Yoga, Meditation, Ayurveda, Healthy Living...)"
                className="w-full pl-16 pr-6 py-5 bg-green-50 border-2 border-green-200 rounded-3xl outline-none focus:border-green-900 focus:ring-4 focus:ring-green-100 text-base font-medium transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="md:w-72">
              <div className="relative">
                <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-green-600" size={22} />
                <select
                  className="w-full pl-16 pr-12 py-5 bg-green-50 border-2 border-green-200 rounded-3xl outline-none focus:border-green-900 focus:ring-4 focus:ring-green-100 appearance-none text-base font-medium"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-20">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <RefreshCw className="h-14 w-14 text-green-900 animate-spin" />
            <p className="mt-6 text-gray-700 font-medium text-lg">
              Loading the best courses for you...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-red-100 shadow-xl">
            <BookOpen className="mx-auto h-20 w-20 text-red-400 mb-6" strokeWidth={1.3} />
            <h3 className="text-3xl font-black text-red-900 mb-4">Something went wrong</h3>
            <p className="text-gray-700 text-lg mb-8">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-4 bg-green-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-green-800 transition-all shadow-lg"
            >
              Try Again
            </button>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-green-100 shadow-xl">
            <BookOpen className="mx-auto h-20 w-20 text-green-300 mb-6" strokeWidth={1.3} />
            <h3 className="text-3xl font-black text-green-900 mb-4">No courses found</h3>
            <p className="text-gray-700 text-lg mb-8">Try different keywords or clear filters</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
              }}
              className="px-8 py-4 bg-green-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-green-800 transition-all shadow-lg"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7 md:gap-8">
            {filteredCourses.map((course) => (
              <Link
                key={course._id}
                to={`/course/${course.slug || course._id}`}
                className="group bg-white rounded-[2.5rem] overflow-hidden border border-green-100 shadow-lg hover:shadow-2xl hover:border-green-300 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-video bg-green-50 overflow-hidden">
                  {course.thumbnail ? (
                    <img
                      src={getThumbnailUrl(course.thumbnail)}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1506126279646-90a0780e2b9b?w=800&auto=format&fit=crop&q=80';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
                      <GraduationCap className="h-24 w-24 text-green-300" strokeWidth={1} />
                    </div>
                  )}

                  <div className="absolute top-5 right-5 bg-gradient-to-r from-green-700 to-green-600 text-white px-5 py-2 rounded-2xl text-sm font-black shadow-lg">
                    {formatPrice(course.price, course.discountedPrice)}
                  </div>
                </div>

                <div className="p-7 flex flex-col flex-grow">
                  <div className="flex items-center gap-3 mb-4 text-xs font-black uppercase tracking-wider text-gray-600">
                    <span className="text-green-700">{course.language || 'English'}</span>
                    <span>•</span>
                    <span>{course.category?.name || 'General'}</span>
                  </div>

                  <h3 className="text-2xl font-black text-green-900 mb-3 group-hover:text-green-800 transition-colors line-clamp-2 leading-tight">
                    {course.title}
                  </h3>

                  {course.subtitle && (
                    <p className="text-gray-700 mb-6 line-clamp-2 text-sm leading-relaxed">
                      {course.subtitle}
                    </p>
                  )}

                  <div className="mt-auto pt-6 border-t border-green-100 flex items-center justify-between text-sm font-medium text-gray-700">
                   

                    <div className="flex items-center gap-2 text-green-700 font-black group-hover:translate-x-1 transition-transform">
                      View Details
                      <ChevronRight size={18} strokeWidth={3} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;