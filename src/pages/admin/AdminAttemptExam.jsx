// src/pages/admin/AdminAttemptExam.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

/* ── STYLES ── */
const GS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');

  .aae-root * { box-sizing: border-box; }
  .aae-root { font-family: 'DM Sans', sans-serif; background: #f9fafb; min-height: 100vh; }

  @keyframes aae-spin   { to { transform: rotate(360deg); } }
  @keyframes aae-fadeUp { from{opacity:0;transform:translateY(14px);} to{opacity:1;transform:translateY(0);} }
  @keyframes aae-pop    { from{opacity:0;transform:scale(0.95);} to{opacity:1;transform:scale(1);} }

  .aae-fadeup { animation: aae-fadeUp 0.4s ease both; }
  .aae-pop    { animation: aae-pop    0.3s ease both; }

  /* Exam card */
  .aae-card {
    background: #fff;
    border: 1.5px solid #e5e7eb;
    border-radius: 20px;
    overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .aae-card:hover { border-color: #d1d5db; box-shadow: 0 8px 32px rgba(0,0,0,0.07); }

  /* Table rows */
  .aae-tr { border-top: 1px solid #f3f4f6; transition: background 0.12s; }
  .aae-tr:hover { background: #f9fafb; }

  /* Grant button */
  .aae-grant-btn {
    padding: 8px 18px;
    background: #16a34a;
    color: #fff;
    border: none;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-weight: 700;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.18s;
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  }
  .aae-grant-btn:hover:not(:disabled) { background: #15803d; box-shadow: 0 4px 16px rgba(22,163,74,0.35); transform: translateY(-1px); }
  .aae-grant-btn:disabled { background: #e5e7eb; color: #9ca3af; box-shadow: none; cursor: not-allowed; }

  /* Number input */
  .aae-input {
    width: 90px;
    padding: 8px 12px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.82rem;
    font-weight: 600;
    color: #111111;
    outline: none;
    transition: border-color 0.15s;
    background: #fff;
  }
  .aae-input:focus { border-color: #16a34a; box-shadow: 0 0 0 3px rgba(22,163,74,0.1); }
  .aae-input::-webkit-outer-spin-button,
  .aae-input::-webkit-inner-spin-button { -webkit-appearance: none; }

  /* Refresh button */
  .aae-refresh:hover:not(:disabled) { background: #1a1a1a !important; }

  /* Scrollbar */
  .aae-table-wrap::-webkit-scrollbar { height: 4px; }
  .aae-table-wrap::-webkit-scrollbar-track { background: #f9fafb; }
  .aae-table-wrap::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }

  @media (max-width: 640px) {
    .aae-page-pad { padding: 20px 14px 60px !important; }
    .aae-header-row { flex-direction: column !important; align-items: flex-start !important; }
  }
`;

/* ── HELPERS ── */
const API_URL     = (import.meta.env.VITE_API_URL || 'http://10.27.1.208:5000').trim();
const getRowKey   = (examId, studentId) => `${examId}:${studentId}`;
const fmtDate     = (d) => d ? new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';
const getDuration = (exam) => {
  if (exam.duration) return exam.duration;
  if (exam.startDate && exam.endDate) return Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / 60000);
  return '—';
};

/* ── PILL ── */
const Pill = ({ children, green, black, outlined }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', gap: 4,
    fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.08em',
    padding: '4px 10px', borderRadius: 99,
    textTransform: 'uppercase',
    background: green ? '#f0fdf4' : black ? '#111111' : '#f3f4f6',
    color:      green ? '#16a34a' : black ? '#ffffff'  : '#6b7280',
    border:     green ? '1.5px solid #bbf7d0' : black ? '1.5px solid #111111' : '1.5px solid #e5e7eb',
  }}>
    {children}
  </span>
);

/* ── STAT MINI ── */
const MiniStat = ({ label, value, green }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.12em' }}>{label}</span>
    <span style={{ fontSize: '1rem', fontWeight: 800, color: green ? '#16a34a' : '#111111', fontFamily: "'DM Mono', monospace" }}>{value}</span>
  </div>
);

/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
const AdminAttemptExam = () => {
  const [exams,        setExams]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [actionMsg,    setActionMsg]    = useState({});
  const [extraCounts,  setExtraCounts]  = useState({});
  const [expanded,     setExpanded]     = useState({});   // examId → bool

  const fetchExams = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) { setError('No auth token. Please login.'); return; }
      const res = await axios.get(`${API_URL}/api/v1/admin/exams`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (res.data.success) {
        setExams(res.data.data || []);
        // default: all expanded
        const exp = {};
        (res.data.data || []).forEach(e => { exp[e._id] = true; });
        setExpanded(exp);
      } else { setError(res.data.message || 'Failed to load exams'); }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchExams(); }, []);

  const handleCountChange = (examId, studentId, value) => {
    const key = getRowKey(examId, studentId);
    const num = parseInt(value, 10);
    setExtraCounts(p => ({ ...p, [key]: isNaN(num) || value === '' ? '' : Math.max(1, num) }));
  };

  const grantExtra = async (examId, studentId) => {
    const key   = getRowKey(examId, studentId);
    const count = Number(extraCounts[key] ?? 1);
    if (count <= 0) { setActionMsg(p => ({ ...p, [key]: 'error:Enter a number > 0' })); return; }

    setActionMsg(p => ({ ...p, [key]: 'loading' }));
    try {
      const token = localStorage.getItem('token');
      const res   = await axios.post(
        `${API_URL}/api/v1/admin/exams/${examId}/grant-extra-attempt`,
        { studentId, customerId: studentId, extraCount: count },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      if (res.data.success) {
        setActionMsg(p => ({ ...p, [key]: `success:+${count} attempt${count>1?'s':''} granted!` }));
        setExtraCounts(p => ({ ...p, [key]: '' }));
        setTimeout(() => { fetchExams(); setActionMsg(p => { const n={...p}; delete n[key]; return n; }); }, 1800);
      } else {
        setActionMsg(p => ({ ...p, [key]: `error:${res.data.message || 'Failed'}` }));
      }
    } catch (err) {
      setActionMsg(p => ({ ...p, [key]: `error:${err.response?.data?.message || 'Failed'}` }));
    }
  };

  const toggleExam = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  /* ── LOADING ── */
  if (loading) return (
    <div className="aae-root" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, minHeight:'100vh' }}>
      <style>{GS}</style>
      <div style={{ width:44, height:44, border:'3px solid #e5e7eb', borderTopColor:'#16a34a', borderRadius:'50%', animation:'aae-spin 0.8s linear infinite' }} />
      <p style={{ color:'#9ca3af', fontWeight:600, fontSize:'0.9rem', margin:0 }}>Loading exams…</p>
    </div>
  );

  /* ── ERROR ── */
  if (error) return (
    <div className="aae-root" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, minHeight:'100vh', padding:24 }}>
      <style>{GS}</style>
      <div style={{ background:'#fff', border:'1.5px solid #e5e7eb', borderRadius:20, padding:'44px 36px', textAlign:'center', maxWidth:380 }}>
        <div style={{ fontSize:'2.5rem', marginBottom:12 }}>⚠️</div>
        <h2 style={{ margin:'0 0 8px', fontWeight:800, fontSize:'1.1rem', color:'#111111' }}>Something went wrong</h2>
        <p style={{ color:'#9ca3af', fontSize:'0.875rem', margin:'0 0 20px' }}>{error}</p>
        <button onClick={fetchExams} style={{ padding:'10px 24px', background:'#111111', color:'#fff', border:'none', borderRadius:10, fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:'0.82rem', cursor:'pointer' }}>
          🔄 Retry
        </button>
      </div>
    </div>
  );

  /* ── EMPTY ── */
  if (exams.length === 0) return (
    <div className="aae-root" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, minHeight:'100vh', padding:24 }}>
      <style>{GS}</style>
      <div style={{ fontSize:'2.5rem' }}>📭</div>
      <p style={{ color:'#9ca3af', fontWeight:600, fontSize:'0.9rem', margin:0 }}>No exams found. Create one first.</p>
    </div>
  );

  /* ── MAIN ── */
  return (
    <div className="aae-root">
      <style>{GS}</style>

      <div className="aae-page-pad" style={{ maxWidth:1400, margin:'0 auto', padding:'36px 28px 60px' }}>

        {/* PAGE HEADER */}
        <div className="aae-header-row" style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:28, gap:16 }}>
          <div>
            <p style={{ margin:'0 0 4px', fontSize:'0.62rem', fontWeight:800, letterSpacing:'0.2em', textTransform:'uppercase', color:'#9ca3af' }}>Admin Panel</p>
            <h1 style={{ margin:0, fontSize:'clamp(1.6rem,3vw,2.1rem)', fontWeight:800, color:'#111111', letterSpacing:'-0.5px', lineHeight:1.1 }}>
              Manage Attempts
            </h1>
          </div>
          <button
            onClick={fetchExams}
            disabled={loading}
            className="aae-refresh"
            style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 22px', background:'#111111', color:'#fff', border:'none', borderRadius:12, fontFamily:"'DM Sans',sans-serif", fontWeight:800, fontSize:'0.78rem', letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', boxShadow:'0 4px 16px rgba(0,0,0,0.15)', transition:'all 0.2s' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>
            </svg>
            Refresh
          </button>
        </div>

        {/* SUMMARY BAR */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:12, marginBottom:24 }}>
          {[
            { label:'Total Exams',    value:exams.length,                                              green:false },
            { label:'Total Students', value:exams.reduce((s,e)=>s+(e.allowedStudents?.length||0),0),  green:false },
            { label:'Published',      value:exams.filter(e=>e.isPublished).length,                     green:true  },
            { label:'Results Out',    value:exams.filter(e=>e.resultPublished).length,                 green:true  },
          ].map((c,i) => (
            <div key={c.label} className="aae-fadeup" style={{ background:'#fff', border:'1.5px solid #e5e7eb', borderRadius:14, padding:'16px 18px', animationDelay:`${i*0.05}s`, boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
              <p style={{ margin:'0 0 4px', fontSize:'1.4rem', fontWeight:800, color:c.green?'#16a34a':'#111111', fontFamily:"'DM Mono',monospace" }}>{c.value}</p>
              <p style={{ margin:0, fontSize:'0.65rem', fontWeight:700, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.12em' }}>{c.label}</p>
            </div>
          ))}
        </div>

        {/* EXAM CARDS */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {exams.map((exam, eIdx) => {
            const isOpen     = expanded[exam._id] !== false;
            const students   = exam.allowedStudents || [];
            const examTitle  = exam.title?.en || exam.title || 'Untitled Exam';
            const duration   = getDuration(exam);

            return (
              <div key={exam._id} className="aae-card aae-fadeup" style={{ animationDelay:`${eIdx*0.06}s` }}>

                {/* ── EXAM HEADER ── */}
                <div
                  onClick={() => toggleExam(exam._id)}
                  style={{ padding:'22px 24px', cursor:'pointer', borderBottom: isOpen ? '1.5px solid #f3f4f6' : 'none', transition:'background 0.15s', userSelect:'none' }}
                  onMouseEnter={e => e.currentTarget.style.background='#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background='#fff'}
                >
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>

                    {/* Left */}
                    <div style={{ display:'flex', alignItems:'flex-start', gap:14, flex:1, minWidth:0 }}>
                      {/* Toggle icon */}
                      <div style={{ width:38, height:38, borderRadius:10, flexShrink:0, marginTop:2, display:'flex', alignItems:'center', justifyContent:'center', background:isOpen?'#f0fdf4':'#f3f4f6', border:`1.5px solid ${isOpen?'#bbf7d0':'#e5e7eb'}`, color:isOpen?'#16a34a':'#9ca3af', transition:'all 0.2s', fontSize:'0.9rem' }}>
                        {isOpen ? '▲' : '▼'}
                      </div>

                      <div style={{ minWidth:0 }}>
                        <h2 style={{ margin:'0 0 8px', fontSize:'1.05rem', fontWeight:800, color:'#111111', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {examTitle}
                        </h2>

                        {/* Meta row */}
                        <div style={{ display:'flex', flexWrap:'wrap', gap:16, alignItems:'center' }}>
                          <MiniStat label="Duration"     value={`${duration} min`} />
                          <MiniStat label="Max Attempts" value={exam.maxAttempts || 1} />
                          <MiniStat label="Students"     value={students.length} green />
                          <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
                            <span style={{ fontSize:'0.62rem', fontWeight:700, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.12em' }}>Period</span>
                            <span style={{ fontSize:'0.78rem', fontWeight:600, color:'#374151', fontFamily:"'DM Mono',monospace", whiteSpace:'nowrap' }}>
                              {fmtDate(exam.startDate)} → {fmtDate(exam.endDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Status pills */}
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'flex-start', flexShrink:0 }} onClick={e => e.stopPropagation()}>
                      {exam.isPublished
                        ? <Pill green>✓ Published</Pill>
                        : <Pill>Draft</Pill>}
                      {exam.resultPublished && <Pill green>✓ Results Out</Pill>}
                      {exam.course?.title && <Pill black>{exam.course.title}</Pill>}
                    </div>
                  </div>
                </div>

                {/* ── STUDENTS TABLE ── */}
                {isOpen && (
                  <div className="aae-pop">
                    <div style={{ padding:'0 24px 6px', paddingTop:16 }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                        <p style={{ margin:0, fontSize:'0.72rem', fontWeight:800, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.14em' }}>
                          Allowed Students — {students.length}
                        </p>
                      </div>
                    </div>

                    {students.length === 0 ? (
                      <div style={{ padding:'32px 24px', textAlign:'center' }}>
                        <p style={{ color:'#9ca3af', fontSize:'0.875rem', fontStyle:'italic', margin:0 }}>No students assigned yet.</p>
                      </div>
                    ) : (
                      <div className="aae-table-wrap" style={{ overflowX:'auto', paddingBottom:8 }}>
                        <table style={{ width:'100%', borderCollapse:'collapse', minWidth:800 }}>
                          <thead>
                            <tr style={{ background:'#fafafa', borderTop:'1px solid #f3f4f6', borderBottom:'1px solid #f3f4f6' }}>
                              {['#','Student','Email','Attempts Taken','Extra Granted','Grant Extra Attempts'].map((h,hi) => (
                                <th key={h} style={{ padding:'11px 20px', textAlign: hi>=2?'center':'left', fontSize:'0.62rem', fontWeight:800, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.14em', whiteSpace:'nowrap' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {students.map((student, sIdx) => {
                              const studentObj  = typeof student === 'object' ? student : null;
                              const studentId   = studentObj?._id || String(student);
                              const attemptsTaken = studentObj?.attemptsCount || 0;
                              const extraGranted  = exam.extraAttempts?.[studentId] || 0;
                              const rowKey      = getRowKey(exam._id, studentId);
                              const inputVal    = extraCounts[rowKey] ?? '';
                              const msgRaw      = actionMsg[rowKey] || '';
                              const isLoading   = msgRaw === 'loading';
                              const isSuccess   = msgRaw.startsWith('success:');
                              const isError     = msgRaw.startsWith('error:');
                              const msgText     = isSuccess ? msgRaw.slice(8) : isError ? msgRaw.slice(6) : '';

                              return (
                                <tr key={studentId} className="aae-tr">

                                  {/* # */}
                                  <td style={{ padding:'13px 20px', width:48 }}>
                                    <span style={{ fontSize:'0.72rem', fontWeight:700, color:'#9ca3af', fontFamily:"'DM Mono',monospace" }}>{sIdx+1}</span>
                                  </td>

                                  {/* Student */}
                                  <td style={{ padding:'13px 20px' }}>
                                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                      <div style={{ width:32, height:32, borderRadius:9, background:'#f0fdf4', border:'1.5px solid #bbf7d0', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:'0.78rem', color:'#16a34a', flexShrink:0 }}>
                                        {((studentObj?.firstName||studentObj?.name||'S')[0]).toUpperCase()}
                                      </div>
                                      <span style={{ fontWeight:700, fontSize:'0.875rem', color:'#111111' }}>
                                        {studentObj?.firstName || studentObj?.name || 'Student'}
                                      </span>
                                    </div>
                                  </td>

                                  {/* Email */}
                                  <td style={{ padding:'13px 20px', textAlign:'center' }}>
                                    <span style={{ fontSize:'0.78rem', color:'#6b7280', fontFamily:"'DM Mono',monospace" }}>
                                      {studentObj?.email || studentId.substring(0,10)+'…'}
                                    </span>
                                  </td>

                                  {/* Attempts Taken */}
                                  <td style={{ padding:'13px 20px', textAlign:'center' }}>
                                    <span style={{
                                      display:'inline-flex', alignItems:'center', justifyContent:'center',
                                      width:34, height:34, borderRadius:9,
                                      background: attemptsTaken > 0 ? '#f0fdf4' : '#f3f4f6',
                                      border: `1.5px solid ${attemptsTaken > 0 ? '#bbf7d0' : '#e5e7eb'}`,
                                      fontWeight:800, fontSize:'0.88rem',
                                      color: attemptsTaken > 0 ? '#16a34a' : '#9ca3af',
                                      fontFamily:"'DM Mono',monospace",
                                    }}>
                                      {attemptsTaken}
                                    </span>
                                  </td>

                                  {/* Extra Granted */}
                                  <td style={{ padding:'13px 20px', textAlign:'center' }}>
                                    {extraGranted > 0 ? (
                                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'4px 12px', background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:99, fontSize:'0.78rem', fontWeight:800, color:'#16a34a', fontFamily:"'DM Mono',monospace" }}>
                                        +{extraGranted}
                                      </span>
                                    ) : (
                                      <span style={{ fontSize:'0.78rem', color:'#d1d5db', fontFamily:"'DM Mono',monospace" }}>—</span>
                                    )}
                                  </td>

                                  {/* Action */}
                                  <td style={{ padding:'13px 20px' }}>
                                    <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="Count"
                                        value={inputVal}
                                        onChange={e => handleCountChange(exam._id, studentId, e.target.value)}
                                        className="aae-input"
                                        disabled={isLoading}
                                      />
                                      <button
                                        className="aae-grant-btn"
                                        onClick={() => grantExtra(exam._id, studentId)}
                                        disabled={!inputVal || parseInt(inputVal,10) <= 0 || isLoading}
                                      >
                                        {isLoading ? (
                                          <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
                                            <span style={{ width:12, height:12, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'aae-spin 0.7s linear infinite', display:'inline-block' }} />
                                            Granting…
                                          </span>
                                        ) : '+ Grant'}
                                      </button>

                                      {/* Feedback */}
                                      {msgText && (
                                        <span style={{
                                          fontSize:'0.75rem', fontWeight:700,
                                          color: isSuccess ? '#16a34a' : '#dc2626',
                                          display:'inline-flex', alignItems:'center', gap:4,
                                          padding:'4px 10px', borderRadius:8,
                                          background: isSuccess ? '#f0fdf4' : '#fef2f2',
                                          border: `1px solid ${isSuccess ? '#bbf7d0' : '#fecaca'}`,
                                          whiteSpace:'nowrap',
                                        }}>
                                          {isSuccess ? '✓' : '✕'} {msgText}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Card footer */}
                    <div style={{ padding:'11px 20px', background:'#fafafa', borderTop:'1px solid #f3f4f6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontSize:'0.7rem', color:'#9ca3af', fontWeight:600 }}>
                        {students.length} student{students.length!==1?'s':''}
                      </span>
                      <span style={{ fontSize:'0.7rem', fontWeight:700, color: exam.isPublished?'#16a34a':'#9ca3af' }}>
                        {exam.isPublished ? '✓ Live' : 'Draft'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <p style={{ textAlign:'center', marginTop:28, fontSize:'0.75rem', color:'#9ca3af', fontWeight:600 }}>
          {exams.length} exam{exams.length!==1?'s':''} · {exams.reduce((s,e)=>s+(e.allowedStudents?.length||0),0)} total students
        </p>
      </div>
    </div>
  );
};

export default AdminAttemptExam;

// // src/pages/admin/AdminAttemptExam.jsx
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';

// const AdminAttemptExam = () => {
//   const [exams, setExams] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [actionMessage, setActionMessage] = useState({}); // feedback per exam+student
//   const [extraCounts, setExtraCounts] = useState({});     // input value per exam+student

//   const API_URL = (import.meta.env.VITE_API_URL || 'http://10.27.1.208:5000').trim();
//   const getRowKey = (examId, studentId) => `${examId}:${studentId}`;

//   // Fetch all exams with students and attempt data
//   const fetchExams = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem('token');
//       if (!token) {
//         setError('No authentication token found. Please login.');
//         return;
//       }

//       const res = await axios.get(`${API_URL}/api/v1/admin/exams`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });

//       if (res.data.success) {
//         setExams(res.data.data || []);
//       } else {
//         setError(res.data.message || 'Failed to load exams');
//       }
//     } catch (err) {
//       console.error('Fetch exams error:', err);
//       setError(err.response?.data?.message || 'Something went wrong');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchExams();
//   }, []);

//   const handleExtraCountChange = (examId, studentId, value) => {
//     const rowKey = getRowKey(examId, studentId);
//     const num = parseInt(value, 10);
//     if (!isNaN(num) && num >= 0) {
//       setExtraCounts((prev) => ({
//         ...prev,
//         [rowKey]: num,
//       }));
//     } else if (value === '') {
//       setExtraCounts((prev) => ({
//         ...prev,
//         [rowKey]: '',
//       }));
//     }
//   };

//   const grantExtraAttempt = async (examId, studentId) => {
//     const rowKey = getRowKey(examId, studentId);
//     const extraCount = Number(extraCounts[rowKey] ?? 1);

//     if (extraCount <= 0) {
//       setActionMessage((prev) => ({
//         ...prev,
//         [rowKey]: 'Please enter a number greater than 0',
//       }));
//       return;
//     }

//     try {
//       const token = localStorage.getItem('token');
//       if (!token) return;

//       setActionMessage((prev) => ({
//         ...prev,
//         [rowKey]: 'Processing...',
//       }));

//       const res = await axios.post(
//         `${API_URL}/api/v1/admin/exams/${examId}/grant-extra-attempt`,
//         { studentId, customerId: studentId, extraCount },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           },
//         }
//       );

//       if (res.data.success) {
//         setActionMessage((prev) => ({
//           ...prev,
//           [rowKey]: `Success! +${extraCount} extra attempt${extraCount > 1 ? 's' : ''} granted`,
//         }));

//         // Clear input after success
//         setExtraCounts((prev) => ({
//           ...prev,
//           [rowKey]: '',
//         }));

//         // Auto-refresh data after 1 second
//         setTimeout(() => {
//           fetchExams();
//         }, 1000);
//       } else {
//         setActionMessage((prev) => ({
//           ...prev,
//           [rowKey]: `Error: ${res.data.message || 'Failed to grant extra attempt'}`,
//         }));
//       }
//     } catch (err) {
//       console.error('Grant extra attempt failed:', err);
//       const msg = err.response?.data?.message || 'Failed to grant extra attempt';
//       setActionMessage((prev) => ({
//         ...prev,
//         [rowKey]: `Error: ${msg}`,
//       }));
//     }
//   };

//   if (loading) return <div className="p-6 text-center text-gray-600">Loading exams...</div>;

//   if (error) return <div className="p-6 text-red-600 text-center">{error}</div>;

//   if (exams.length === 0) {
//     return (
//       <div className="p-6 text-center text-gray-600">
//         No exams found. Please create an exam first.
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       <h1 className="text-3xl font-bold mb-8 text-gray-800">Manage Student Attempts</h1>

//       <div className="space-y-10">
//         {exams.map((exam) => (
//           <div
//             key={exam._id}
//             className="border rounded-xl shadow-md overflow-hidden bg-white"
//           >
//             {/* Exam Header */}
//             <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
//               <h2 className="text-2xl font-semibold">
//                 {exam.title?.en || exam.title || 'Untitled Exam'}
//               </h2>
//               <div className="mt-2 text-sm opacity-90 flex flex-wrap gap-4">
//                 {exam.course?.title && <span>Course: {exam.course.title}</span>}
//                 <span>
//                   Duration:{' '}
//                   {exam.startDate && exam.endDate
//                     ? Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / 60000)
//                     : '—'}{' '}
//                   min
//                 </span>
//                 <span>Base Max Attempts: {exam.maxAttempts || 1}</span>
//               </div>
//               <div className="mt-1 text-sm">
//                 {new Date(exam.startDate).toLocaleString('en-IN', {
//                   dateStyle: 'medium',
//                   timeStyle: 'short',
//                 })}{' '}
//                 →{' '}
//                 {new Date(exam.endDate).toLocaleString('en-IN', {
//                   dateStyle: 'medium',
//                   timeStyle: 'short',
//                 })}
//               </div>
//               <div className="mt-3 flex gap-3 text-xs">
//                 {exam.isPublished ? (
//                   <span className="bg-green-700 px-3 py-1 rounded-full">Published</span>
//                 ) : (
//                   <span className="bg-orange-600 px-3 py-1 rounded-full">Draft</span>
//                 )}
//                 {exam.resultPublished && (
//                   <span className="bg-purple-700 px-3 py-1 rounded-full">
//                     Result Published
//                   </span>
//                 )}
//               </div>
//             </div>

//             {/* Students Table */}
//             <div className="p-6">
//               <h3 className="font-semibold text-xl mb-4 text-gray-800">
//                 Allowed Students ({exam.allowedStudents?.length || 0})
//               </h3>

//               {exam.allowedStudents?.length > 0 ? (
//                 <div className="overflow-x-auto rounded-lg border border-gray-200">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead className="bg-gray-100">
//                       <tr>
//                         <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase">
//                           Name
//                         </th>
//                         <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase">
//                           Email
//                         </th>
//                         <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 uppercase">
//                           Attempts Taken
//                         </th>
//                         <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 uppercase">
//                           Extra Attempts Granted
//                         </th>
//                         <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 uppercase">
//                           Action
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-200 bg-white">
//                       {exam.allowedStudents.map((student) => {
//                         const studentObj = typeof student === 'object' ? student : null;
//                         const studentId = studentObj?._id || String(student);
//                         const attemptsTaken = studentObj?.attemptsCount || 0;
//                         const extraGranted = exam.extraAttempts?.[studentId] || 0;
//                         const rowKey = getRowKey(exam._id, studentId);
//                         const inputValue = extraCounts[rowKey] ?? '';
//                         const msg = actionMessage[rowKey];

//                         return (
//                           <tr key={studentId} className="hover:bg-gray-50 transition-colors">
//                             <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                               {studentObj?.firstName || studentObj?.name || 'Student'}
//                             </td>
//                             <td className="px-6 py-4 text-sm text-gray-600">
//                               {studentObj?.email || studentId.substring(0, 8) + '...'}
//                             </td>
//                             <td className="px-6 py-4 text-center text-sm font-medium">
//                               {attemptsTaken > 0 ? (
//                                 <span className="text-indigo-700 font-bold">{attemptsTaken}</span>
//                               ) : (
//                                 <span className="text-gray-400">0</span>
//                               )}
//                             </td>
//                             <td className="px-6 py-4 text-center text-sm font-medium">
//                               {extraGranted > 0 ? (
//                                 <span className="text-green-700 font-bold">+{extraGranted}</span>
//                               ) : (
//                                 '—'
//                               )}
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="flex items-center gap-3 flex-wrap">
//                                 <input
//                                   type="number"
//                                   min="1"
//                                   placeholder="Enter count"
//                                   value={inputValue}
//                                   onChange={(e) => handleExtraCountChange(exam._id, studentId, e.target.value)}
//                                   className="w-24 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                                 />
//                                 <button
//                                   onClick={() => grantExtraAttempt(exam._id, studentId)}
//                                   disabled={!inputValue || parseInt(inputValue, 10) <= 0}
//                                   className={`px-5 py-2 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition ${
//                                     inputValue && parseInt(inputValue, 10) > 0
//                                       ? 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
//                                       : 'bg-gray-400 cursor-not-allowed'
//                                   }`}
//                                 >
//                                   Grant
//                                 </button>

//                                 {msg && (
//                                   <span
//                                     className={`text-sm font-medium ml-3 ${
//                                       msg.includes('Success')
//                                         ? 'text-green-600'
//                                         : msg.includes('Error')
//                                         ? 'text-red-600'
//                                         : 'text-gray-600'
//                                     }`}
//                                   >
//                                     {msg}
//                                   </span>
//                                 )}
//                               </div>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               ) : (
//                 <p className="text-gray-500 italic text-center py-6">
//                   No students assigned to this exam yet.
//                 </p>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default AdminAttemptExam;


