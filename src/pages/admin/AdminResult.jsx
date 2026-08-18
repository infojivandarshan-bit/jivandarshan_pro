import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Trophy,
  TrendingUp,
  Users,
  FileText,
  Loader2,
  AlertCircle,
  Send,
  CheckCheck,
  EyeOff,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";

const PublishButton = ({ examId, hasUnpublished, publishState, onPublish }) => {
  const state = publishState[examId] || "idle";

  if (!hasUnpublished || state === "done") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full whitespace-nowrap">
        <CheckCheck size={12} /> All Published
      </span>
    );
  }

  if (state === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1.5 rounded-full whitespace-nowrap">
        <AlertCircle size={12} /> Failed
      </span>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      onClick={(e) => {
        e.stopPropagation();
        onPublish(examId);
      }}
      disabled={state === "loading"}
      className="inline-flex items-center gap-1.5 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-1.5 rounded-full shadow-sm shadow-indigo-200 transition-colors uppercase tracking-wide whitespace-nowrap"
    >
      {state === "loading" ? (
        <>
          <Loader2 size={12} className="animate-spin" /> Publishing…
        </>
      ) : (
        <>
          <Send size={12} /> Publish All
        </>
      )}
    </motion.button>
  );
};

const getStatusBadge = (status) => {
  const styleMap = {
    passed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    failed: "bg-red-50 text-red-600 border-red-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    submitted: "bg-blue-50 text-blue-700 border-blue-200",
    expired: "bg-gray-50 text-gray-600 border-gray-200",
  };
  const iconMap = {
    passed: <CheckCircle2 size={11} />,
    failed: <XCircle size={11} />,
    pending: <Clock size={11} />,
    submitted: <CheckCircle2 size={11} />,
    expired: <XCircle size={11} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border capitalize whitespace-nowrap ${
        styleMap[status] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {iconMap[status] || null}
      {status || "—"}
    </span>
  );
};

const getScoreColor = (pct) =>
  pct >= 75 ? "text-emerald-700" : pct >= 50 ? "text-amber-700" : "text-red-600";

const getScoreBg = (pct) =>
  pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-red-400";

const AdminResult = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedExams, setExpandedExams] = useState({});
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [publishState, setPublishState] = useState({});

  const baseURL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem("token");

  const fetchResults = useCallback(async () => {
    if (!token) {
      setError("Auth token missing. Please login again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${baseURL}/api/v1/admin/exams/results`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to fetch results");

      setResults(data.data || []);
    } catch (err) {
      setError(err.message || "Failed to load results. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [baseURL, token]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Bulk publish all attempts for one exam
  const handleBulkPublish = useCallback(
    async (examId) => {
      if (publishState[examId] === "loading") return;
      if (!window.confirm("Publish ALL results for this exam? Students will see their scores.")) return;

      setPublishState((prev) => ({ ...prev, [examId]: "loading" }));

      try {
        const res = await fetch(`${baseURL}/api/v1/admin/exams/${examId}/publish-result`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Bulk publish failed");

        toast.success("All results published successfully");
        setPublishState((prev) => ({ ...prev, [examId]: "done" }));
        fetchResults();
      } catch (err) {
        console.error("Bulk publish error:", err);
        toast.error("Failed to publish all results");
        setPublishState((prev) => ({ ...prev, [examId]: "error" }));
        setTimeout(() => {
          setPublishState((prev) => {
            const n = { ...prev };
            if (n[examId] === "error") n[examId] = "idle";
            return n;
          });
        }, 5000);
      }
    },
    [baseURL, token, publishState, fetchResults]
  );

  // Publish single attempt
  const handlePublishSingle = useCallback(
    async (attemptId) => {
      if (!window.confirm("Publish this student's result?")) return;

      try {
        const res = await fetch(`${baseURL}/api/v1/admin/exams/attempts/${attemptId}/publish`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "Publish failed");
        }

        toast.success("Result published for this student");
        setResults((prev) =>
          prev.map((r) => (r._id === attemptId ? { ...r, resultPublished: true } : r))
        );
      } catch (err) {
        console.error("Single publish error:", err);
        toast.error(err.message || "Failed to publish");
      }
    },
    [baseURL, token]
  );

  // Unpublish single attempt
  const handleUnpublishSingle = useCallback(
    async (attemptId) => {
      if (!window.confirm("Unpublish this student's result? They will no longer see it.")) return;

      try {
        const res = await fetch(`${baseURL}/api/v1/admin/exams/attempts/${attemptId}/unpublish`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "Unpublish failed");
        }

        toast.success("Result unpublished");
        setResults((prev) =>
          prev.map((r) => (r._id === attemptId ? { ...r, resultPublished: false } : r))
        );
      } catch (err) {
        console.error("Unpublish error:", err);
        toast.error(err.message || "Failed to unpublish");
      }
    },
    [baseURL, token]
  );

  // Helpers
  const getScore = (r) => r.totalScore ?? r.obtainedMarks ?? 0;
  const getScorePct = (r) =>
    r.exam?.totalMarks ? Math.round((getScore(r) / r.exam.totalMarks) * 100) : 0;

  const totalResults = results.length;
  const passedCount = results.filter((r) => ["passed", "submitted"].includes(r.status)).length;
  const avgScore =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + getScorePct(r), 0) / results.length)
      : 0;
  const uniqueStudents = new Set(results.map((r) => r.student?._id || r.student)).size;

  const statusOptions = ["all", ...new Set(results.map((r) => r.status).filter(Boolean))];
  const filteredResults = results.filter(
    (r) => filterStatus === "all" || r.status === filterStatus
  );

  const grouped = {};
  filteredResults.forEach((r) => {
    const id = r.exam?._id || "unknown";
    if (!grouped[id]) grouped[id] = { exam: r.exam, results: [] };
    grouped[id].results.push(r);
  });

  Object.values(grouped).forEach((g) => {
    g.results.sort((a, b) => {
      if (sortBy === "score") return getScorePct(b) - getScorePct(a);
      if (sortBy === "name") return (a.student?.name || "").localeCompare(b.student?.name || "");
      return new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt);
    });
  });

  const groupedList = Object.values(grouped);
  const toggleExam = (id) => setExpandedExams((p) => ({ ...p, [id]: !p[id] }));

  const statCards = [
    { label: "Total Attempts", value: totalResults, icon: FileText, color: "indigo" },
    { label: "Unique Students", value: uniqueStudents, icon: Users, color: "violet" },
    { label: "Passed / Submitted", value: passedCount, icon: Trophy, color: "emerald" },
    { label: "Average Score", value: `${avgScore}%`, icon: TrendingUp, color: "amber" },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <div className="space-y-6 py-8 px-6 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">
              Admin Panel
            </p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Exam Results</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={fetchResults}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-gray-900/15 hover:bg-gray-800 disabled:opacity-60 transition-colors"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Results
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`bg-white rounded-2xl border border-${card.color}-100 p-5 flex items-center gap-4 shadow-sm`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center bg-${card.color}-50 text-${card.color}-600`}
              >
                <card.icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-black text-gray-900">{card.value}</p>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">
                  {card.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Filter:</span>
            <div className="flex gap-1.5 flex-wrap">
              {statusOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
                    filterStatus === s ? "bg-gray-900 text-white shadow" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 outline-none focus:border-gray-800"
            >
              <option value="date">Latest First</option>
              <option value="score">Highest Score</option>
              <option value="name">Student Name</option>
            </select>
          </div>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl text-sm font-medium flex items-center gap-3"
            >
              <AlertCircle size={18} /> {error}
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="animate-spin text-indigo-500" size={48} />
            <p className="mt-4 text-gray-600 font-medium">Loading exam results...</p>
          </div>
        ) : groupedList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-20 text-center">
            <BarChart3 size={48} className="mx-auto text-gray-300 mb-6" />
            <p className="text-xl font-black text-gray-700 mb-2">No results found</p>
            <p className="text-gray-500">
              {filterStatus !== "all"
                ? `No attempts with status "${filterStatus}"`
                : "No students have submitted any exams yet"}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedList.map((group, index) => {
              const examId = group.exam?._id || "unknown";
              const isOpen = expandedExams[examId] !== false;

              const hasUnpublished = group.results.some((r) => !r.resultPublished);
              const groupAvg = group.results.length
                ? Math.round(group.results.reduce((s, r) => s + getScorePct(r), 0) / group.results.length)
                : 0;

              return (
                <motion.div
                  key={examId}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="bg-white rounded-3xl border border-gray-100 shadow overflow-hidden"
                >
                  {/* Exam Header */}
                  <div
                    className="px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExam(examId)}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          isOpen ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-black text-lg text-gray-900 truncate">
                          {group.exam?.title?.en || group.exam?.title || "Untitled Exam"}
                        </h3>
                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
                          <span>
                            {group.results.length} attempt{group.results.length !== 1 ? "s" : ""}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className={getScoreColor(groupAvg)}>Avg {groupAvg}%</span>
                          {group.exam?.totalMarks && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span>Total: {group.exam.totalMarks} marks</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      <PublishButton
                        examId={examId}
                        hasUnpublished={hasUnpublished}
                        publishState={publishState}
                        onPublish={handleBulkPublish}
                      />
                    </div>
                  </div>

                  {/* Students Table */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="overflow-x-auto border-t border-gray-100">
                          <table className="w-full min-w-[1100px]">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Student
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Attempt
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Score
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Status
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Published
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Action
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">
                                  Submitted
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {group.results.map((result) => {
                                const pct = getScorePct(result);
                                const score = getScore(result);
                                return (
                                  <tr
                                    key={result._id}
                                    className="border-t border-gray-100 hover:bg-indigo-50/30 transition-colors"
                                  >
                                    <td className="px-6 py-4">
                                      <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 shrink-0">
                                          {(result.student?.name?.[0] ||
                                            result.student?.email?.[0] ||
                                            "?").toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                          <div className="font-medium text-gray-900 truncate max-w-[180px]">
                                            {result.student?.name || "Student"}
                                          </div>
                                          <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                            <Mail size={12} /> {result.student?.email || "—"}
                                          </div>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="px-6 py-4">
                                      <span className="inline-flex px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
                                        Attempt #{result.attemptNumber || 1}
                                      </span>
                                    </td>

                                    <td className="px-6 py-4">
                                      <div className="flex items-center gap-4">
                                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden max-w-[140px]">
                                          <div
                                            className={`h-full rounded-full ${getScoreBg(pct)}`}
                                            style={{ width: `${pct}%` }}
                                          />
                                        </div>
                                        <span className={`font-bold ${getScoreColor(pct)}`}>
                                          {score} / {result.exam?.totalMarks || "—"}
                                          <span className="text-xs font-normal text-gray-500 ml-1">
                                            ({pct}%)
                                          </span>
                                        </span>
                                      </div>
                                    </td>

                                    <td className="px-6 py-4">{getStatusBadge(result.status)}</td>

                                    <td className="px-6 py-4 font-medium">
                                      {result.resultPublished ? (
                                        <span className="text-emerald-600">Yes</span>
                                      ) : (
                                        <span className="text-amber-600">No</span>
                                      )}
                                    </td>

                                    <td className="px-6 py-4">
                                      {result.resultPublished ? (
                                        <button
                                          onClick={() => handleUnpublishSingle(result._id)}
                                          className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm font-medium"
                                        >
                                          <EyeOff size={14} /> Unpublish
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => handlePublishSingle(result._id)}
                                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                          <Send size={14} /> Publish
                                        </button>
                                      )}
                                    </td>

                                    <td className="px-6 py-4 text-sm text-gray-600">
                                      {result.submittedAt
                                        ? new Date(result.submittedAt).toLocaleString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })
                                        : "—"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-sm">
                          <span className="text-gray-600">
                            {group.results.length} attempt{group.results.length !== 1 ? "s" : ""}
                          </span>
                          <span className={`font-bold ${getScoreColor(groupAvg)}`}>
                            Group Average: {groupAvg}%
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {!loading && groupedList.length > 0 && (
          <div className="text-center text-sm text-gray-500 mt-8">
            Showing {filteredResults.length} of {results.length} attempts across {groupedList.length} exams
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminResult;