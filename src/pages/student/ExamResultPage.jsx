// src/pages/student/MyExamResults.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api/v1` 
  : 'http://10.27.1.208:5000/api/v1';

const MyExamResults = () => {
  const navigate = useNavigate();
  const { language, t } = useLanguage() || { language: 'en' };

  const [publishedResults, setPublishedResults] = useState([]);
  const [pendingAttempts, setPendingAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      setError(t('auth.please_login') || 'Please login to view results');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        // 1. Published results (with scores)
        const publishedRes = await axios.get(`${API_BASE}/site/my-results`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (publishedRes.data.success) {
          setPublishedResults(publishedRes.data.data || []);
        }

        // 2. All submitted attempts (without scores if not published)
        const attemptsRes = await axios.get(`${API_BASE}/site/my-attempts`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (attemptsRes.data.success) {
          // Filter only submitted ones, group by exam if needed
          const submitted = attemptsRes.data.data
            .filter(a => a.status === 'submitted')
            .map(attempt => ({
              ...attempt,
              examTitle: attempt.exam?.title?.[language] || attempt.exam?.title || 'Untitled Exam',
              isPublished: attempt.resultPublished || false,
            }));

          // Optional: group by exam (latest attempt per exam)
          const latestPerExam = {};
          submitted.forEach(a => {
            const eid = a.exam._id;
            if (!latestPerExam[eid] || a.attemptNumber > latestPerExam[eid].attemptNumber) {
              latestPerExam[eid] = a;
            }
          });

          setPendingAttempts(Object.values(latestPerExam));
        }

      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to load data';
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, language]);

  const getLocalized = (obj) => {
    if (!obj) return 'Untitled';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj.en || obj.hi || obj.gu || 'Untitled';
  };

  if (loading) return <div className="text-center p-10">{t('examResult.Loading_your_results') ||'Loading your results...'}</div>;
  if (error) {
    return (
      <div className="text-center p-10 text-red-600">
        <h2>Error</h2>
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-10">
        {t('admin.exam.my_results') || 'My Exam Results'}
      </h1>

      {/* Published Results Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-6 text-green-700">
          Published Results
        </h2>

        {publishedResults.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {/* No published results yet. */}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {publishedResults.map((result) => (
              <div
                key={result.attemptId}
                className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">
                    {getLocalized(result.exam.title)}
                  </h3>
                  <span className={`px-4 py-1 rounded-full text-sm font-bold ${
                    result.percentage >= 50 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {result.percentage}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <div className="text-gray-600">Score</div>
                    <div className="font-bold text-lg">
                      {result.obtainedMarks} / {result.exam.totalMarks}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600">Attempt</div>
                    <div className="font-medium">#{result.attemptNumber}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Submitted</div>
                    <div className="text-gray-700">
                      {new Date(result.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/attempt/${result.attemptId}`)}
                  className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Submitted / Pending Section */}
      <section>
        <h2 className="text-2xl font-semibold mb-6 text-amber-700">
          Submitted Exams (Results Pending)
        </h2>

        {pendingAttempts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            You haven't submitted any exams yet.
          </p>
        ) : (
          <div className="space-y-4">
            {pendingAttempts.map((attempt) => (
              <div
                key={attempt._id}
                className="bg-white border rounded-lg p-5 flex justify-between items-center"
              >
                <div>
                  <h3 className="font-semibold text-lg">
                    {attempt.examTitle}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Attempt #{attempt.attemptNumber} • Submitted on{' '}
                    {new Date(attempt.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  {attempt.isPublished ? (
                    <span className="text-green-600 font-medium">Result Published</span>
                  ) : (
                    <span className="text-amber-600 font-medium">Result Pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="text-center mt-10">
        <button
          onClick={() => navigate('/exams')}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Back to Available Exams
        </button>
      </div>
    </div>
  );
};

export default MyExamResults;