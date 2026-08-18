// src/pages/student/AllExamsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import AuthModal from "../../components/common/AuthModal"; 

const BASE_URL = import.meta.env.VITE_API_URL 
const API_BASE = `${BASE_URL}/api/v1/site`;

const AllExamsPage = () => {
  const { language, t } = useLanguage();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllExams = async () => {
      try {
        setLoading(true);
        setError(null);

       const token = localStorage.getItem('token');

if (!token) {
  setShowAuthModal(true);
  setLoading(false);
  return;
}

        // Send current language to backend
        const res = await axios.get(`${API_BASE}/exams`, {
          params: { lang: language },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.data.success) {
          throw new Error(res.data.message || t('common.failed_to_load') || 'Failed to load exams');
        }

        // ──── DEBUG: See what data is actually coming from API ────
        console.log('API Response - language:', language);
        console.log('Exams data:', res.data.data);

        setExams(res.data.data || []);
      } catch (err) {
        console.error('Fetch exams error:', err);
        const msg =
          err.response?.data?.message ||
          err.message ||
          t('common.something_went_wrong') ||
          'Something went wrong';
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchAllExams();
  }, [language, t]); 

 const handleStartExam = async (exam) => {

   const token = localStorage.getItem("token");

  if (!token) {
    setShowAuthModal(true);
    return;
  }

  const now = new Date();
  const start = new Date(exam.startDate);
  const end = new Date(exam.endDate);

  // 1. Time check - frontend pe pehle hi rok do (better UX)
  if (now < start) {
    const mins = Math.ceil((start - now) / 60000);
    toast.error(
      t('admin.exam.not_started_yet') ||
      `Exam will start in ${mins} minute${mins > 1 ? 's' : ''}`
    );
    return;
  }

  if (now > end) {
    toast.error(t('admin.exam.time_ended') || "Exam time has ended");
    return;
  }

  // 2. Backend call with better error handling
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error(t('common.please_login') || "Please login first");
      navigate('/login');
      return;
    }

    const res = await axios.post(
      `${API_BASE}/exams/${exam._id}/start`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    if (res.data.success) {
      toast.success(t('admin.exam.started_successfully') || "Exam started successfully!");
      navigate(`/exam/${exam._id}`);
    }
  } catch (err) {
    // ──── Yeh part sabse important hai ────
    let errorMessage = t('common.something_went_wrong') || "Something went wrong";

    // Backend se aane wale common error messages ko user-friendly banao
    if (err.response) {
      const status = err.response.status;
      const serverMsg = err.response.data?.message || "";

      if (status === 403 || status === 401) {
        if (serverMsg.toLowerCase().includes("already attempted") || 
            serverMsg.toLowerCase().includes("second attempt") ||
            serverMsg.includes("already taken")) {
          errorMessage = t('exam.already_attempted') || 
            "You have already attempted this exam. Multiple attempts not allowed.";
        } else if (serverMsg.toLowerCase().includes("not allowed") || 
                   serverMsg.toLowerCase().includes("permission")) {
          errorMessage = t('exam.not_allowed') || "You are not allowed to start this exam.";
        } else {
          errorMessage = t('common.session_expired') || "Session expired. Please login again.";
        }
      } 
      else if (status === 400) {
        if (serverMsg.toLowerCase().includes("time") || 
            serverMsg.includes("not started")) {
          errorMessage = t('exam.not_started_server') || 
            "Exam has not started yet. Please wait until the start time.";
        } else if (serverMsg.toLowerCase().includes("ended") || 
                   serverMsg.includes("over")) {
          errorMessage = t('exam.already_ended') || "This exam has already ended.";
        } else {
          errorMessage = serverMsg || "Invalid request. Please try again.";
        }
      } 
      else if (status === 404) {
        errorMessage = t('exam.not_found') || "Exam not found.";
      } 
      else if (status >= 500) {
        errorMessage = t('common.server_error') || 
          "Server error occurred. Please try again later or contact support.";
      } 
      else {
        errorMessage = serverMsg || errorMessage;
      }
    } 
    else if (err.request) {
      // Network error
      errorMessage = t('common.network_error') || 
        "Network error. Please check your internet connection.";
    }

    toast.error(errorMessage);
    console.error('Start exam error:', err);
  }
};
  const getLocalized = (field) => {
    if (!field) return t('common.no_data') || 'No data';
    
    if (typeof field === 'string') return field;

    if (typeof field === 'object' && field !== null) {
      return field[language] || field.en || field.hi || field.gu || 'No translation';
    }

    return t('common.no_data') || 'No data';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-2xl font-semibold text-gray-700 animate-pulse">
          {t('common.loading') || 'Loading available exams...'}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-10 bg-white rounded-2xl shadow-lg max-w-lg mx-auto">
          <h2 className="text-3xl font-bold text-red-600 mb-4">
            {t('common.error') || 'Error'}
          </h2>
          <p className="text-xl text-gray-700">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {t('common.try_again') || 'Try Again'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
            {t('admin.exam.available_exams') || 'Available Exams'}
          </h1>
          <p className="text-2xl text-gray-700 max-w-3xl mx-auto">
            {t('admin.exam.select_exam_description') ||
              'Select an exam to test your knowledge and track your progress'}
          </p>
        </div>

        {/* Empty State */}
        {exams.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-xl border border-gray-200 max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              {t('admin.exam.no_exams_available') || 'No Exams Available Yet'}
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              {t('admin.exam.check_back_soon') ||
                "We're preparing new exams for you. Please check back soon!"}
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-10 py-4 bg-indigo-600 text-white text-lg font-semibold rounded-xl hover:bg-indigo-700 transition"
            >
              {t('common.back_to_home') || 'Back to Home'}
            </button>
          </div>
        ) : (
          /* Exam Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10">
            {exams.map((exam) => (
              <div
                key={exam._id}
                className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col h-full transform hover:-translate-y-2"
              >
                <div className="p-8 flex flex-col flex-grow">
                  {/* Title - safe for both string and object */}
                  <h2 className="text-3xl font-bold text-gray-900 mb-5 line-clamp-2">
                    {getLocalized(exam.title) || 'Untitled Exam'}
                  </h2>

                  {/* Description - safe for both string and object */}
                  <p className="text-gray-700 mb-8 flex-grow line-clamp-5 text-lg leading-relaxed">
                    {getLocalized(exam.description) ||
                      'This exam will help you evaluate your understanding of key concepts.'}
                  </p>

                  {/* Meta Info */}
                  <div className="flex items-center justify-between mb-8 text-base text-gray-600">

  <div className="flex items-center">
    <svg
      className="w-6 h-6 mr-2 text-indigo-600"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>

    <span className="font-medium">
      {new Date(exam.startDate).toLocaleString(
        language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }
      )}
    </span>

  </div>

</div>

                  {/* Start Button */}
                  <button
                    onClick={() => handleStartExam(exam)}
                    className="mt-auto w-full py-4 px-8 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    {t('admin.exam.start_exam') || 'Start Exam'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>

    <AuthModal
  isOpen={showAuthModal}
  onClose={() => setShowAuthModal(false)}
  initialView="login"
/>
    </>
  );
};

export default AllExamsPage;