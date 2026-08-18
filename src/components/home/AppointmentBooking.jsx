import React, { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import {
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Loader2,
  Info,
  ChevronLeft,
  ChevronRight,
  ShieldCheck, // Added ShieldCheck import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext"; // Added useLanguage import
import { useAuth } from "../../context/AuthContext";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";

const formatTimeTo12h = (timeStr) => {
  if (!timeStr) return "";
  try {
    const [hours, minutes] = timeStr.split(":");
    let h = parseInt(hours, 10);
    const m = minutes || "00";
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'
    return `${h}:${m} ${ampm}`;
  } catch (err) {
    return timeStr;
  }
};

const AppointmentBooking = () => {
  const { user } = useAuth();
  const { t } = useLanguage(); // Initialized useLanguage hook
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [activeDate, setActiveDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const dateScrollRef = useRef(null);
  console.log(user);
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await api.get("/site/booking/sessions");
      const data = res.data.data || [];
      console.log("appointment data is featch",data)
      setSessions(data);
      if (data.length > 0) {
        const first = data[0];
        setSelectedSession(first);
        if (first.slots?.length > 0) {
          setActiveDate(format(new Date(first.slots[0].date), "yyyy-MM-dd"));
        }
      }
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
      toast.error(t("home.appointment.error_load_sessions")); // Translated error message
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    // Added handleInputChange
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    // Added resetForm
    setIsSuccess(false);
    setSelectedSlot(null);
    // Optionally reset other states if needed, e.g., selectedSession
    // For now, just allowing to book another session for the same selected session
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      toast.error(t("home.appointment.select_slot_error")); // Translated error message
      return;
    }

    setIsProcessing(true);
    console.log("Booking details:", { selectedSlot, formData, user });
    try {
      await api.post("/site/booking", {
        slotId: selectedSlot._id,
        guestInfo: formData,
      });
      setIsSuccess(true);
      toast.success(t("home.appointment.booking_success")); // Translated success message
    } catch (err) {
      const errorMsg = err.response?.data?.message || t("home.appointment.booking_failed");
      toast.error(errorMsg, {
        duration: 5000,
        id: "booking-error",
      });

      // If slot is no longer available, refresh list to show updated status
      if (err.response?.status === 400 || errorMsg.toLowerCase().includes("available")) {
        fetchSessions();
        setSelectedSlot(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

 if (loading) {
  return (
    <div className="flex justify-center items-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-green-900" />
    </div>
  );
}

if (sessions.length === 0) {
  return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-semibold text-gray-700">
        No sessions available
      </h2>
      <p className="text-gray-500 mt-2">
        Please check back later.
      </p>
    </div>
  );
}

  // Group slots by date
  const slotsByDate =
    selectedSession?.slots?.reduce((acc, slot) => {
      const dateKey = format(new Date(slot.date), "yyyy-MM-dd");
      acc[dateKey] = acc[dateKey] || [];
      acc[dateKey].push(slot);
      return acc;
    }, {}) || {};

  const dates = Object.keys(slotsByDate).sort();

  const scrollDates = (direction) => {
    if (dateScrollRef.current) {
      const delta = direction === "left" ? -140 : 140;
      dateScrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
    }
  };

  return (
    <section
      className="py-12 md:py-16 lg:py-20 bg-linear-to-b from-white to-green-50/30"
      id="book-appointment"
    >
      <Helmet>
  <title>Book Appointment - Jivan Darshan NDS | Natural Health Consultation</title>
  <meta
    name="description"
    content="Book an appointment with Jivan Darshan for New Diet System (NDS) consultation. Get expert diet and nutrition counseling, gastric problem solution, diabetes control through diet, high blood pressure management, kidney problem solution and holistic therapy guidance."
    data-rh="true"
  />
  <link rel="canonical" href={window.location.origin + "/appointment"} />
</Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-10 md:mb-14 lg:mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight"
          >
            {t("home.appointment.title").split(" ")[0]}{" "}
            <span className="text-green-900">
              {t("home.appointment.title").split(" ")[1]}
            </span>
          </motion.h2>
          <p className="mt-3 text-gray-600 text-base md:text-lg max-w-2xl mx-auto">
            {t("home.appointment.subtitle")}
          </p>
        </div>

        {/* ─── 1. Choose Session ─── (Moved to top – most attractive section) */}
        <div className="mb-12 lg:mb-16">
          <h3 className="text-sm md:text-base font-semibold text-gray-600 uppercase tracking-wider mb-5 md:mb-6 text-center md:text-left">
            {t("home.appointment.step_1")}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6 lg:gap-8">
            {sessions.map((session) => {
              const isSelected = selectedSession?._id === session._id;
              return (
                <motion.button
                  key={session._id}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedSession(session);
                    setSelectedSlot(null);
                    if (session.slots?.length) {
                      setActiveDate(
                        format(new Date(session.slots[0].date), "yyyy-MM-dd"),
                      );
                    }
                  }}
                  className={`group rounded-2xl border p-5 md:p-6 transition-all duration-300 flex flex-col h-full
                    ${isSelected
                      ? "bg-green-900 border-green-900 text-white shadow-2xl ring-2 ring-green-800/20"
                      : "bg-white border-gray-200 hover:border-green-300 hover:shadow-xl hover:-translate-y-1"
                    }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wide
                      ${isSelected ? "bg-white/25 text-white" : "bg-green-50 text-green-800 group-hover:bg-green-100"}`}
                    >
                      {session.mode}
                    </span>
                    <span className="text-xl md:text-2xl font-bold">
                      ₹{session.price}
                    </span>
                  </div>

                  <h4 className="font-semibold text-lg md:text-xl leading-tight mb-3 line-clamp-2">
                    {session.title}
                  </h4>

                  <div
                    className={`mt-auto flex items-center gap-2 text-sm pt-3 border-t
                    ${isSelected
                        ? "border-green-700/40 text-green-100"
                        : "border-gray-100 text-gray-600 group-hover:text-gray-800"
                      }`}
                  >
                    <User size={16} />
                    <span>
                      {session.tutor?.name ||
                        t("home.appointment.expert_tutor")}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* ─── Main Booking Card ─── */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-md overflow-hidden">
          <div className="p-6 md:p-8 lg:p-10">
            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 md:py-16"
              >
                <div className="w-20 h-20 bg-green-100 text-green-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {t("home.appointment.confirmed")}
                </h3>
                <p className="text-gray-600 text-lg mb-8">
                  {t("home.appointment.follow_up")}
                </p>
                <button
                  onClick={resetForm}
                  className="px-10 py-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition"
                >
                  {t("home.appointment.book_another")}
                </button>
              </motion.div>
            ) : (
              <div className="space-y-10 md:space-y-12">
                {/* 2. Date & Time */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      {t("home.appointment.step_2")}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => scrollDates("left")}
                        className="p-2.5 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={() => scrollDates("right")}
                        className="p-2.5 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>

                  <div
                    ref={dateScrollRef}
                    className="flex gap-3 overflow-x-auto pb-5 snap-x snap-mandatory scrollbar-hide"
                  >
                    {dates.map((date) => {
                      const d = new Date(date);
                      const isActive = activeDate === date;
                      return (
                        <button
                          key={date}
                          onClick={() => {
                            setActiveDate(date);
                            setSelectedSlot(null);
                          }}
                          className={`shrink-0 w-16 md:w-20 py-3.5 rounded-2xl border-2 transition-all snap-start
                            ${isActive
                              ? "bg-green-900 border-green-900 text-white shadow-md"
                              : "bg-white border-gray-200 text-gray-700 hover:border-green-300 hover:shadow"
                            }`}
                        >
                          <div className="text-xs font-semibold opacity-80">
                            {format(d, "EEE")}
                          </div>
                          <div className="text-xl font-bold mt-1">
                            {format(d, "dd")}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeDate || "empty"}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6"
                    >
                      {activeDate &&
                        slotsByDate[activeDate]?.map((slot) => {
                          const isBooked = slot.status === "booked" || slot.isBooked;
                          const isSelected = selectedSlot?._id === slot._id;

                          return (
                            <button
                              key={slot._id}
                              disabled={isBooked}
                              onClick={() => !isBooked && setSelectedSlot(slot)}
                              className={`relative py-3.5 rounded-xl text-sm font-semibold transition-all border-2 flex flex-col items-center justify-center gap-1
                                ${isBooked
                                  ? "bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed opacity-70"
                                  : isSelected
                                    ? "bg-green-900 border-green-900 text-white shadow-md"
                                    : "bg-white border-gray-200 text-gray-700 hover:border-green-300 hover:shadow"
                                }`}
                            >
                              <span>
                                {formatTimeTo12h(slot.startTime)} - {formatTimeTo12h(slot.endTime)}
                              </span>
                              {isBooked && (
                                <span className="text-[10px] uppercase tracking-tighter font-bold bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">
                                  Booked
                                </span>
                              )}
                            </button>
                          );
                        })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* 3. Your Information */}
                <form
                  onSubmit={handleBooking}
                  className="space-y-10 pt-6 border-t border-gray-100"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      {t("home.appointment.step_3")}
                    </h3>
                    {selectedSlot && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-green-800 bg-green-50 px-3 py-1.5 rounded-lg">
                        <CheckCircle2 size={14} />
                        {format(new Date(selectedSlot.date), "MMM dd")} •{" "}
                        {formatTimeTo12h(selectedSlot.startTime)}
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    {["firstName", "lastName", "email", "phone"].map(
                      (field) => (
                        <div key={field} className="space-y-1.5">
                          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">
                            {field === "firstName"
                              ? t("home.appointment.form.first_name")
                              : field === "lastName"
                                ? t("home.appointment.form.last_name")
                                : field === "email"
                                  ? t("home.appointment.form.email")
                                  : t("home.appointment.form.phone")}
                          </label>
                          <input
                            required
                            type={
                              field === "email"
                                ? "email"
                                : field === "phone"
                                  ? "tel"
                                  : "text"
                            }
                            name={field} // Added name attribute
                            placeholder={
                              field === "firstName"
                                ? t("home.appointment.form.placeholder_first")
                                : field === "lastName"
                                  ? t("home.appointment.form.placeholder_last")
                                  : field === "email"
                                    ? t(
                                      "home.appointment.form.placeholder_email",
                                    )
                                    : t(
                                      "home.appointment.form.placeholder_phone",
                                    )
                            }
                            value={formData[field]}
                            onChange={handleInputChange} // Changed to handleInputChange
                            className="w-full px-5 py-3.5 bg-white border border-gray-200 rounded-xl
                            focus:border-green-300 focus:ring-1 focus:ring-green-200 outline-none
                            font-medium text-gray-800 transition-all shadow-sm"
                          />
                        </div>
                      ),
                    )}
                  </div>

                  <div>
                    <button
                      disabled={isProcessing || !selectedSlot}
                      type="submit"
                      className="w-full py-4 bg-green-900 text-white rounded-2xl font-semibold text-base
                        hover:bg-green-800 active:scale-[0.98] transition-all shadow-md
                        flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>{t("home.appointment.processing")}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={20} />
                          <span>{t("home.appointment.confirm")}</span>
                        </>
                      )}
                    </button>

                    <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1.5">
                      <Info size={14} className="opacity-70" />
                      <span>{t("home.appointment.manual_confirm")}</span>
                    </p>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
};

export default AppointmentBooking;
