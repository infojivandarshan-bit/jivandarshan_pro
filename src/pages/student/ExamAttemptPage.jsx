// src/pages/student/ExamAttemptPage.jsx
import React, { useState, useEffect , useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`;

const FontInjector = () => {
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Noto+Sans+Gujarati:wght@400;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);
  return null;
};

const C = {
  pageBg:      '#f9fafb',
  white:       '#ffffff',
  textPrimary: '#111111',
  textSub:     '#4b5563',
  textMuted:   '#9ca3af',
  border:      '#e5e7eb',
  borderGreen: '#86efac',
  green:       '#16a34a',
  greenMid:    '#22c55e',
  greenLight:  '#dcfce7',
  greenFaint:  '#f0fdf4',
  greenDark:   '#14532d',
  red:         '#dc2626',
};

const KF = `
  @keyframes spin  { to { transform: rotate(360deg); } }
  @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.4;} }
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(14px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .q-card { animation: fadeUp 0.3s ease both; }
  .opt-row:hover {
    border-color: ${C.greenMid} !important;
    background: ${C.greenFaint} !important;
  }
  .submit-btn:hover:not(:disabled) {
    box-shadow: 0 6px 24px rgba(22,163,74,0.35) !important;
    transform: translateY(-2px) !important;
  }
`;

// ── Language Switcher Component ──
const LanguageSwitcher = ({ currentLang, onChange }) => {
  const { t } = useLanguage();

  const languages = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'hi', label: t('language.hindi') || 'हिन्दी', flag: '🇮🇳' },
    { code: 'gu', label: t('language.gujarati') || 'ગુજરાતી', flag: '🇮🇳' },
  ];

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      background: C.white,
      border: `1px solid ${C.border}`,
      borderRadius: 10,
      padding: '6px 10px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    }}>
    
      <select
        value={currentLang}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: 'transparent',
          border: 'none',
          fontSize: '0.95rem',
          fontWeight: 600,
          color: C.textPrimary,
          cursor: 'pointer',
          outline: 'none',
        }}
      >
        {languages.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const ExamAttemptPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { language: globalLanguage, t, changeLanguage } = useLanguage();

  const [currentLanguage, setCurrentLanguage] = useState(globalLanguage || 'en');

  useEffect(() => {
    setCurrentLanguage(globalLanguage || 'en');
  }, [globalLanguage]);

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [reloading, setReloading] = useState(false);
  const [attemptStartedAtMs, setAttemptStartedAtMs] = useState(null);
  const [attemptExpectedEndMs, setAttemptExpectedEndMs] = useState(null);
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    const loadExam = async () => {
      if (!examId) {
        toast.error(t('common.invalid_exam_id') || 'Invalid exam ID');
        navigate('/exams');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error(t('common.please_login') || 'Please login');
          navigate('/login');
          return;
        }

        const res = await axios.get(`${API_BASE}/site/exams/${examId}`, {
          params: { lang: currentLanguage },
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.data.success) throw new Error(res.data.message || 'Cannot load exam');

        const examData = res.data.data;
        setExam(examData);
        setQuestions(examData.questions || []);

        // Time validation
        const now = new Date();
        const start = new Date(examData.startDate);
        const end = new Date(examData.endDate);

        if (now < start) {
          const diffMin = Math.round((start - now) / 60000);
          throw new Error(`${t('exam.not_started_yet') || 'Exam starts in'} ~${diffMin} min`);
        }

        if (now > end) {
          throw new Error(t('exam.time_expired') || 'Exam time has expired');
        }

        // Start (or continue) attempt and use server time-left/expectedEndTime.
        const startRes = await axios.post(
          `${API_BASE}/site/exams/${examId}/start`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const attemptData = startRes.data?.data || {};
        const startedAtMs = attemptData.startedAt ? new Date(attemptData.startedAt).getTime() : null;
        const expectedEndMs = attemptData.expectedEndTime ? new Date(attemptData.expectedEndTime).getTime() : end.getTime();

        setAttemptStartedAtMs(startedAtMs);
        setAttemptExpectedEndMs(expectedEndMs);
        autoSubmittedRef.current = false;

        const initialLeft = typeof attemptData.timeLeftSeconds === 'number'
          ? attemptData.timeLeftSeconds
          : Math.max(0, Math.floor((expectedEndMs - Date.now()) / 1000));
        setTimeLeft(initialLeft);
      } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Cannot start exam';
        setError(msg);
        toast.error(msg, { duration: 7000 });
      } finally {
        setLoading(false);
        setReloading(false);
      }
    };

    loadExam();
  }, [examId, currentLanguage, navigate, t]); // Re-runs when language changes

  // Timer countdown
  useEffect(() => {
    if (!attemptExpectedEndMs || submitting) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.floor((attemptExpectedEndMs - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        toast.warning(t('admin.exam.time_up_auto_submit') || 'Time is up!');
       setTimeout(() => {
        handleSubmitExam({ force: true, isAutoSubmit: true });
      }, 800);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [attemptExpectedEndMs, submitting, t]);

  const formatTime = (s) => {
    const total = Math.max(0, Number(s) || 0);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleOptionChange = (qId, idx) => setAnswers((p) => ({ ...p, [qId]: idx }));

  const handleSubmitExam = async ({ force = false, isAutoSubmit = false } = {}) => {

  if (submitting) return;

  setSubmitting(true);

  const payload = {
    answers: questions
      .filter((q) => answers[q._id] !== undefined && answers[q._id] !== null)
      .map((q) => ({
        question: q._id,
        selectedOptionIndex: answers[q._id],
      })),
  };

  try {
    const token = localStorage.getItem('token');
    const res = await axios.post(
      `${API_BASE}/site/exams/${examId}/submit`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (res.data.success) {
      toast.success(t('admin.exam.submitted_success') || "परीक्षा सफलतापूर्वक जमा हो गई!");

      const totalMarks = questions.reduce((s, q) => s + (q.marks || 0), 0);
      const percentage =
        totalMarks > 0 ? Math.round((res.data.totalScore / totalMarks) * 100) : 0;

      const correctCount = questions.filter((q) => {
        const correctIdx = q.options.findIndex((o) => o.isCorrect === true);
        return answers[q._id] === correctIdx;
      }).length;

      const timeTakenSeconds = attemptStartedAtMs
        ? Math.floor((Date.now() - attemptStartedAtMs) / 1000)
        : 0;

      navigate('/my-results', {
        state: {
          examTitle: getLocalized(exam?.title) || 'Exam',
          score: res.data.totalScore,
          totalMarks,
          percentage,
          timeTaken: formatTime(timeTakenSeconds),
          totalQuestions: questions.length,
          correctAnswers: correctCount,
          autoSubmitted: isAutoSubmit,   
        },
      });
    } else {
      throw new Error(res.data.message || "Submit failed");
    }
  } catch (err) {
    console.error("Submit error:", err);

    const msg =
      err.response?.data?.message ||
      (isAutoSubmit
        ? "समय समाप्त होने पर जमा करने में समस्या आई। कृपया जल्दी से सबमिट बटन दबाएँ।"
        : t('exam.submit_failed') || "जमा करने में असफल");

    toast.error(msg, { duration: 8000 });

    if (isAutoSubmit) {
      
      setSubmitting(false);
    }
  } finally {
    if (!isAutoSubmit) {
      setSubmitting(false);
    }
  
  }
};

  const getLocalized = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    if (typeof field === 'object') return field[currentLanguage] || field.en || field.hi || field.gu || '';
    return '';
  };

  const answeredCount = Object.keys(answers).length;
  const pct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;
  const urgent = timeLeft < 300 && timeLeft > 0;

  if (loading || reloading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: C.pageBg,
        gap: 18,
      }}>
        <FontInjector /><style>{KF}</style>
        <div style={{ width: 44, height: 44, border: '4px solid #e5e7eb', borderTop: '4px solid #16a34a', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ fontSize: '1rem', fontWeight: 500, color: C.textSub }}>
          {reloading ? 'भाषा अपडेट हो रही है...' : 'Exam तैयार हो रहा है...'}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: C.pageBg,
        padding: 24,
      }}>
        <FontInjector /><style>{KF}</style>
        <div style={{
          background: C.white,
          border: '1px solid #fecaca',
          borderRadius: 18,
          padding: '44px 36px',
          textAlign: 'center',
          maxWidth: 400,
          width: '100%',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        }}>
          <span style={{ fontSize: '2.8rem', marginBottom: 14, display: 'block' }}>⚠️</span>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: C.red, margin: '0 0 10px' }}>
            {t('common.error') || 'Error'}
          </h2>
          <p style={{ color: C.textSub, lineHeight: 1.6, marginBottom: 26, fontSize: '0.875rem' }}>
            {error}
          </p>
          <button
            style={{
              padding: '12px 28px',
              background: `linear-gradient(135deg, ${C.greenDark}, ${C.green})`,
              color: C.white,
              border: 'none',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/exams')}
          >
            {t('common.back_to_exams') || 'Back to Exams'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: "'Sora','Noto Sans Gujarati',sans-serif",
      minHeight: '100vh',
      background: C.pageBg,
      display: 'flex',
      flexDirection: 'column',
      color: C.textPrimary,
    }}>
      <FontInjector />
      <style>{KF}</style>

      {/* Header */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${C.border}`,
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
      }}>
        <div style={{
          maxWidth: 880,
          margin: '0 auto',
          padding: '14px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: C.textPrimary,
              margin: 0,
              letterSpacing: '-0.3px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <span style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: C.greenMid,
                boxShadow: `0 0 6px ${C.greenMid}`,
                animation: 'blink 1.4s ease-in-out infinite',
              }} />
              {getLocalized(exam?.title) || t('admin.exam.default_title') || 'Exam'}
            </h1>

            {/* <LanguageSwitcher 
              currentLang={currentLanguage} 
              onChange={handleLanguageChange} 
            /> */}
          </div>

          {/* Timer & Progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              padding: '6px 14px',
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.white,
              textAlign: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              <div style={{
                fontSize: '0.6rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: C.textMuted,
                marginBottom: 2,
              }}>
                {t('admin.exam.time_remaining') || 'Time Left'}
              </div>
              <div style={{
                fontSize: '1.2rem',
                fontWeight: 800,
                color: urgent ? C.red : C.green,
                fontVariantNumeric: 'tabular-nums',
                lineHeight: 1,
                animation: urgent ? 'blink 1s ease-in-out infinite' : 'none',
              }}>
                {formatTime(timeLeft)}
              </div>
            </div>

            <div style={{ width: 1, height: 32, background: C.border, margin: '0 8px' }} />

            <div style={{
              padding: '6px 14px',
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.white,
              textAlign: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              <div style={{
                fontSize: '0.6rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: C.textMuted,
                marginBottom: 2,
              }}>
                {t('admin.exam.progress') || 'Progress'}
              </div>
              <div style={{
                fontSize: '1.2rem',
                fontWeight: 800,
                color: C.textPrimary,
                lineHeight: 1,
              }}>
                {answeredCount}
                <span style={{ color: C.textMuted, fontWeight: 400, fontSize: '1rem' }}>
                  /{questions.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ height: 3, background: C.greenLight }}>
          <div style={{
            height: '100%',
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${C.green}, ${C.greenMid})`,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </header>

      {/* Main content – keep your existing JSX here */}
      <main style={{
        flexGrow: 1,
        maxWidth: 880,
        width: '100%',
        margin: '0 auto',
        padding: '32px 20px',
      }}>
        {/* Info card */}
        <div style={{
          background: C.white,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          padding: '24px 28px',
          marginBottom: 28,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
        }}>
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${C.greenDark}, ${C.greenMid})`,
            borderRadius: '16px 16px 0 0',
          }} />
          <h2 style={{
            fontSize: '1.4rem',
            fontWeight: 800,
            color: C.textPrimary,
            margin: '0 0 14px',
            letterSpacing: '-0.4px',
          }}>
            {getLocalized(exam?.title) || t('admin.exam.default_title') || 'Exam'}
          </h2>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: C.green,
              background: C.greenFaint,
              border: `1px solid ${C.borderGreen}`,
              padding: '4px 12px',
              borderRadius: 20,
            }}>
              📋 {questions.length} {t('common.questions') || 'Questions'}
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: C.green,
              background: C.greenFaint,
              border: `1px solid ${C.borderGreen}`,
              padding: '4px 12px',
              borderRadius: 20,
            }}>
              ⏱ {formatTime(timeLeft)} {t('common.left') || 'left'}
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: C.green,
              background: C.greenFaint,
              border: `1px solid ${C.borderGreen}`,
              padding: '4px 12px',
              borderRadius: 20,
            }}>
              📅 {new Date().toLocaleDateString(
                currentLanguage === 'gu' ? 'gu-IN' :
                currentLanguage === 'hi' ? 'hi-IN' : 'en-IN',
                { dateStyle: 'medium' }
              )}
            </span>
          </div>

          {exam?.description && (
            <p style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: `1px solid ${C.border}`,
              color: C.textSub,
              fontSize: '0.875rem',
              lineHeight: 1.7,
            }}>
              {getLocalized(exam.description)}
            </p>
          )}
        </div>

        {/* Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {questions.length === 0 ? (
            <div style={{
              background: C.white,
              borderRadius: 16,
              border: `1px solid ${C.border}`,
              padding: '52px 32px',
              textAlign: 'center',
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
            }}>
              <div style={{ fontSize: '2.2rem', marginBottom: 12 }}>📭</div>
              <p style={{ color: C.textSub, fontWeight: 500 }}>
                {t('admin.exam.no_questions') || 'No questions available'}
              </p>
            </div>
          ) : (
            questions.map((q, index) => {
              const answered = answers[q._id] !== undefined;
              return (
                <div
                  key={q._id}
                  className="q-card"
                  style={{
                    background: C.white,
                    border: `1px solid ${answered ? C.borderGreen : C.border}`,
                    borderRadius: 14,
                    padding: '24px 26px',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: answered
                      ? '0 2px 14px rgba(34,197,94,0.12)'
                      : '0 1px 6px rgba(0,0,0,0.04)',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                    animationDelay: `${index * 0.04}s`,
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: 0, left: 0, bottom: 0,
                    width: 4,
                    background: answered
                      ? `linear-gradient(180deg, ${C.greenDark}, ${C.greenMid})`
                      : C.border,
                    transition: 'background 0.3s',
                    borderRadius: '14px 0 0 14px',
                  }} />
                  <div style={{ paddingLeft: 10 }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 14,
                    }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: C.textMuted,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}>
                        {t('admin.exam.question_number', { num: index + 1 }) || `Question ${index + 1}`}
                        {answered && (
                          <span style={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            color: C.green,
                            background: C.greenFaint,
                            border: `1px solid ${C.borderGreen}`,
                            padding: '2px 8px',
                            borderRadius: 10,
                            letterSpacing: '0.06em',
                          }}>
                            ✓ {t('common.answered') || 'Answered'}
                          </span>
                        )}
                      </span>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: C.green,
                        background: C.greenFaint,
                        border: `1px solid ${C.borderGreen}`,
                        padding: '3px 10px',
                        borderRadius: 20,
                      }}>
                        {q.marks} {t('admin.exam.marks') || 'marks'}
                      </span>
                    </div>

                    <p style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: C.textPrimary,
                      lineHeight: 1.65,
                      marginBottom: 18,
                    }}>
                      {getLocalized(q.questionText)}
                    </p>

                    <div>
                      {q.options.map((opt) => {
                        const sel = answers[q._id] === opt.index;
                        return (
                          <label
                            key={opt.index}
                            className="opt-row"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 12,
                              padding: '13px 16px',
                              borderRadius: 10,
                              border: `1.5px solid ${sel ? C.green : C.border}`,
                              background: sel ? C.greenFaint : C.white,
                              cursor: 'pointer',
                              marginBottom: 8,
                              transition: 'all 0.18s ease',
                              userSelect: 'none',
                            }}
                          >
                            <input
                              type="radio"
                              name={`q-${q._id}`}
                              checked={sel}
                              onChange={() => handleOptionChange(q._id, opt.index)}
                              style={{ display: 'none' }}
                            />
                            <span style={{
                              width: 18,
                              height: 18,
                              borderRadius: '50%',
                              border: `2px solid ${sel ? C.green : '#d1d5db'}`,
                              background: sel ? C.green : 'transparent',
                              flexShrink: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.18s',
                            }}>
                              {sel && <span style={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                background: C.white,
                              }} />}
                            </span>
                            <span style={{
                              fontSize: '0.92rem',
                              color: sel ? C.greenDark : C.textSub,
                              fontWeight: sel ? 600 : 400,
                              lineHeight: 1.5,
                              transition: 'color 0.18s',
                            }}>
                              {getLocalized(opt.text)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Submit Section */}
        <div style={{
          marginTop: 32,
          padding: '24px 28px',
          background: C.white,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 40,
        }}>
          <p style={{
            fontSize: '0.9rem',
            color: C.textSub,
            fontWeight: 500,
            margin: 0,
          }}>
            <span style={{ color: C.green, fontWeight: 700 }}>{answeredCount}</span> of{' '}
            <span style={{ color: C.green, fontWeight: 700 }}>{questions.length}</span>{' '}
            {t('admin.exam.answered') || 'answered'}
            {answeredCount < questions.length && (
              <span style={{ color: '#d97706', fontSize: '0.78rem', marginLeft: 8 }}>
                — {questions.length - answeredCount} {t('common.remaining') || 'remaining'}
              </span>
            )}
          </p>

          <button
            className="submit-btn"
            onClick={handleSubmitExam}
            disabled={submitting || timeLeft <= 0 || questions.length === 0}
            style={{
              padding: '13px 40px',
              background: submitting || questions.length === 0
                ? '#f3f4f6'
                : `linear-gradient(135deg, ${C.greenDark}, ${C.green})`,
              color: submitting || questions.length === 0 ? C.textMuted : C.white,
              border: `1px solid ${submitting || questions.length === 0 ? C.border : C.green}`,
              borderRadius: 10,
              fontFamily: "'Sora',sans-serif",
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: submitting || questions.length === 0 ? 'not-allowed' : 'pointer',
              boxShadow: submitting || questions.length === 0 ? 'none' : '0 4px 16px rgba(22,163,74,0.25)',
              transition: 'all 0.2s ease',
              letterSpacing: '0.02em',
            }}
          >
            {submitting
              ? `⏳ ${t('admin.exam.submitting') || 'Submitting...'}`
              : `✅ ${t('admin.exam.submit_exam') || 'Submit Exam'}`}
          </button>
        </div>
      </main>
    </div>
  );
};

export default ExamAttemptPage;
