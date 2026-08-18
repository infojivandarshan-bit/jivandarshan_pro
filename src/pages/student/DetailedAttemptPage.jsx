// src/pages/student/DetailedAttemptPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from "../../context/LanguageContext";

const API_BASE = import.meta.env.VITE_API_URL || 'http://10.27.1.208:5000';

/* ── Font injector ── */
const FontInjector = () => {
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Noto+Sans+Gujarati:wght@400;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);
  return null;
};

/* ── Keyframes ── */
const KF = `
  @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
  @keyframes scaleIn { from { opacity:0; transform:scale(0.88); } to { opacity:1; transform:scale(1); } }
  @keyframes strokeDraw { from { stroke-dashoffset: 283; } to { stroke-dashoffset: 0; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .fade-up   { animation: fadeUp  0.45s ease both; }
  .scale-in  { animation: scaleIn 0.4s  ease both; }
  .stroke-anim { animation: strokeDraw 1.2s ease-out both; }
  .spinner { width:44px;height:44px;border:4px solid #e5e7eb;border-top-color:#16a34a;border-radius:50%;animation:spin 0.8s linear infinite; }
`;

/* ── Colors ── */
const C = {
  pageBg: '#f9fafb', white: '#ffffff',
  textPrimary: '#111111', textSub: '#4b5563', textMuted: '#9ca3af',
  border: '#e5e7eb',
  green: '#16a34a', greenDark: '#14532d', greenLight: '#dcfce7', borderGreen: '#86efac', greenFaint: '#f0fdf4',
  red: '#dc2626', redFaint: '#fef2f2', redBorder: '#fecaca',
  indigo: '#4f46e5', indigoFaint: '#eef2ff', indigoBorder: '#c7d2fe',
  amber: '#d97706', amberFaint: '#fffbeb', amberBorder: '#fde68a',
};

/* ── Stat card ── */
const StatCard = ({ icon, label, value, color = C.textPrimary, bg = C.white, border = C.border, delay = '0s' }) => (
  <div className="fade-up" style={{
    background: bg, border: `1px solid ${border}`, borderRadius: 16,
    padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
    animationDelay: delay,
  }}>
    <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{icon}</div>
    <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.textMuted, marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: '1.7rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
  </div>
);

/* ── Score ring ── */
const ScoreRing = ({ pct, score, totalMarks, isPassed }) => {
  const circumference = 283;
  const offset = circumference - (circumference * Math.min(pct, 100)) / 100;

  return (
    <div className="scale-in" style={{
      background: C.white, border: `2px solid ${isPassed ? C.borderGreen : C.redBorder}`,
      borderRadius: 24, padding: '40px 32px', textAlign: 'center',
      boxShadow: isPassed ? '0 6px 32px rgba(34,197,94,0.15)' : '0 6px 32px rgba(220,38,38,0.12)',
      animationDelay: '0.1s',
    }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
        <div style={{ position: 'relative', width: 200, height: 200 }}>
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r="45" fill="transparent" stroke={isPassed ? C.greenLight : C.redBorder} strokeWidth="10" />
            <circle
              className="stroke-anim"
              cx="50" cy="50" r="45" fill="transparent"
              stroke={isPassed ? C.green : C.red}
              strokeWidth="10" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={offset}
              style={{ animationDelay: '0.3s' }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {/* <span style={{ fontSize: '3.2rem', fontWeight: 800, color: isPassed ? C.green : C.red, lineHeight: 1 }}>
              {pct.toFixed(0)}%
            </span> */}
            <span style={{ fontSize: '1rem', color: C.textMuted, marginTop: 6, fontWeight: 600 }}>
              {score} / {totalMarks || '?'}
            </span>
          </div>
        </div>
      </div>

      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 10,
        padding: '8px 24px', borderRadius: 999,
        background: isPassed ? C.greenFaint : C.redFaint,
        border: `1px solid ${isPassed ? C.borderGreen : C.redBorder}`,
        fontSize: '1rem', fontWeight: 700,
        color: isPassed ? C.green : C.red,
      }}>
        {isPassed ? '✓ PASSED' : '✗ FAILED'}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   Main Component
───────────────────────────────────────────────────────────── */
const DetailedAttemptPage = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
   const { t } = useLanguage();

  // Language fallback
  let language = 'en';
  try {
    const { useLanguage } = require('../../context/LanguageContext');
    language = useLanguage()?.language || 'en';
  } catch {}

  const getLocalized = (obj) => {
    if (!obj) return 'Exam';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj.en || obj.hi || obj.gu || 'Exam';
  };

  useEffect(() => {
    if (!attemptId || !/^[0-9a-fA-F]{24}$/.test(attemptId)) {
      setError('Invalid attempt ID');
      setLoading(false);
      return;
    }

    const fetchAttempt = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please login again');
          navigate('/login');
          return;
        }

        const res = await axios.get(`${API_BASE}/api/v1/site/my-attempts/${attemptId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.data.success) throw new Error(res.data.message || 'Failed to load attempt');

        setAttempt(res.data.data);
      } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Failed to load attempt details';
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempt();
  }, [attemptId, navigate]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.pageBg }}>
        <FontInjector />
        <style>{KF}</style>
        <div className="spinner" />
        <p style={{ color: C.textMuted, fontWeight: 600, marginTop: 16 }}>Loading your detailed attempt…</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: C.pageBg, padding: '40px 16px', textAlign: 'center' }}>
        <FontInjector /><style>{KF}</style>
        <div style={{ fontSize: '4rem', marginBottom: 16 }}>⚠️</div>
        <h2 style={{ color: C.red, marginBottom: 12 }}>{t('Error_Loading_Attemp') || 'Error Loading Attempt'}</h2>
        <p style={{ color: C.textMuted, maxWidth: 420 }}>{error || 'Attempt not found or access denied'}</p>
        <button
          onClick={() => navigate('/my-results')}
          style={{
            marginTop: 32,
            padding: '14px 40px',
            background: C.green,
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: '1.1rem',
            cursor: 'pointer',
          }}
        >
          ← Back to My Results
        </button>
      </div>
    );
  }

  // ────────────────────────────────────────────────
  // FIXED SCORE CALCULATION + FALLBACK + DEBUG
  // ────────────────────────────────────────────────

  const totalMarksRaw   = attempt.exam?.totalMarks;
  const totalScoreRaw   = attempt.totalScore;

  const totalMarks   = Number(totalMarksRaw) || 0;
  const totalScore   = Number(totalScoreRaw) || 0;

  const totalQuestions = attempt.answers?.length || 0;
  const correctCount   = attempt.answers?.filter(a => a.isCorrect)?.length || 0;

  // Fallback when totalMarks is missing / 0
  const marksPerQuestion = 1; // change to 2, 4, etc. if your questions have fixed marks
  const effectiveTotalMarks = totalMarks > 0 ? totalMarks : (totalQuestions * marksPerQuestion);
  const effectiveScore = totalScore > 0 ? totalScore : (correctCount * marksPerQuestion);

  const pct = effectiveTotalMarks > 0 ? (effectiveScore / effectiveTotalMarks) * 100 : 0;

  // Your passing threshold – CHANGE THIS to match your exam rule
  const PASSING_PERCENTAGE = 33; // ← 33% is common; change to 35/40/50 if needed
  const isPassed = pct >= PASSING_PERCENTAGE;

  // Very important debug – open F12 → Console
  console.log("=== SCORE DEBUG - CHECK THIS ===", {
    attemptId,
    rawTotalMarks: totalMarksRaw,
    rawTotalScore: totalScoreRaw,
    totalQuestions,
    correctCount,
    effectiveTotalMarks,
    effectiveScore,
    calculatedPct: pct.toFixed(2) + '%',
    passingThreshold: PASSING_PERCENTAGE + '%',
    isPassed,
    fullAttempt: attempt
  });

  const submittedDate = attempt.submittedAt
    ? new Date(attempt.submittedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : '—';

  const publishedDate = attempt.resultPublishDate
    ? new Date(attempt.resultPublishDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : null;

  return (
    <div style={{ fontFamily: "'Sora','Noto Sans Gujarati',sans-serif", minHeight: '100vh', background: C.pageBg, padding: '32px 16px 80px', color: C.textPrimary }}>
      <FontInjector />
      <style>{KF}</style>

      <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: 8 }}>
            Attempt #{attempt.attemptNumber}
          </h1>
          <p style={{ fontSize: '1.15rem', fontWeight: 600, color: C.textPrimary, marginBottom: 4 }}>
            {getLocalized(attempt.exam?.title)}
          </p>
          <p style={{ color: C.textMuted, fontSize: '0.95rem' }}>
            Submitted: {submittedDate}
            {publishedDate && <> • Published: {publishedDate}</>}
          </p>
        </div>

        {/* Score Ring */}
        <ScoreRing pct={pct} score={effectiveScore} totalMarks={effectiveTotalMarks} isPassed={isPassed} />

        {/* Prominent correct/wrong display – safety net */}
        <div style={{
          textAlign: 'center',
          fontSize: '1.5rem',
          fontWeight: 700,
          color: correctCount > 0 ? C.green : C.red,
          margin: '20px 0'
        }}>
          {correctCount} correct out of {totalQuestions} questions
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          <StatCard icon="✅" label="Correct"   value={correctCount}                  color={C.green} bg={C.greenFaint} border={C.borderGreen} delay="0.2s" />
          <StatCard icon="❌" label="Wrong"     value={totalQuestions - correctCount} color={C.red}   bg={C.redFaint}   border={C.redBorder}   delay="0.25s" />
          <StatCard icon="📊" label="Score"     value={`${effectiveScore} / ${effectiveTotalMarks}`} color={isPassed ? C.green : C.red} delay="0.3s" />
          {/* <StatCard icon="📈" label="% Score"   value={`${pct.toFixed(1)}%`} color={isPassed ? C.green : C.red} delay="0.35s" /> */}
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate('/my-results')}
          style={{
            marginTop: 40,
            padding: '16px 40px',
            background: `linear-gradient(135deg, ${C.greenDark}, ${C.green})`,
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            fontSize: '1.1rem',
            fontWeight: 700,
            cursor: 'pointer',
            width: '100%',
            boxShadow: '0 6px 20px rgba(22,163,74,0.3)',
          }}
        >
          ← Back to My Results
        </button>
      </div>
    </div>
  );
};

export default DetailedAttemptPage;