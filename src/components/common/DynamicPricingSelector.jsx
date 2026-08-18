import React, { useState, useEffect } from "react";
import coursesApi from "../../services/programApi";
import {
    Calendar,
    Home,
    DollarSign,
    CheckCircle,
    Loader,
    ArrowRight,
    X,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import { toast } from "react-hot-toast";
import AuthModal from "./AuthModal";
import { useLanguage } from "../../context/LanguageContext";
import { getLocalizedLabel } from '../../utils/helpers'

const DynamicPricingSelector = ({ coursesId, courses }) => {
    const [durations, setDurations] = useState([]);
    const [stayTypes, setStayTypes] = useState([]);
    const [selectedDuration, setSelectedDuration] = useState(null);
    const [selectedStayType, setSelectedStayType] = useState(null);
    const [selectedPax, setSelectedPax] = useState(null);
    const [priceData, setPriceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [isAc, setIsAc] = useState(false);
    const [noPlansAvailable, setNoPlansAvailable] = useState(false);
    const {t,language}=useLanguage();

    const { user } = useAuth();
    const navigate = useNavigate();

    // ── Check if pricing is MINUTES based ──
    const isMinutesPricing = React.useMemo(() => {
        return stayTypes.some(st => st.pricingType === "MINUTES");
    }, [stayTypes]);

    // ── Filter stay types based on AC selection ──
    const filteredStayTypes = React.useMemo(() => {
        if (isMinutesPricing) return stayTypes;
        return stayTypes.filter(st => (!!st.isAc) === isAc);
    }, [stayTypes, isAc, isMinutesPricing]);

    const hasAc = stayTypes.some(st => st.isAc);
    const hasNonAc = stayTypes.some(st => !st.isAc);

    useEffect(() => {
        if (isMinutesPricing) return;

        if (hasAc && !hasNonAc && !isAc) {
            setIsAc(true);
        } else if (!hasAc && isAc) {
            setIsAc(false);
        }
    }, [hasAc, hasNonAc, isAc, isMinutesPricing]);

    useEffect(() => {
        if (!selectedStayType) return;

        const stillVisible = filteredStayTypes.find(st =>
            st.stayType === selectedStayType &&
            (st.pax === null || st.pax === selectedPax)
        );

        if (!stillVisible) {
            if (filteredStayTypes.length > 0) {
                setSelectedStayType(filteredStayTypes[0].stayType);
                setSelectedPax(filteredStayTypes[0].pax);
            } else {
                setSelectedStayType(null);
                setSelectedPax(null);
            }
        }
    }, [isAc, filteredStayTypes, selectedStayType, selectedPax]);

    // ── Modal & Form states ────────────────────────────────────────
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [serverErrors, setServerErrors] = useState({});
    const [isSuccess, setIsSuccess] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "+91 ",
    });

    // ── Enrollment states ──
    const [enrolling, setEnrolling] = useState(false);
    const [enrollSuccess, setEnrollSuccess] = useState(false);
    const [enrollError, setEnrollError] = useState(null);

    const getDurationLabel = (durationVal) => {
        if (!courses?.pricingOptions) return "days";
        const opt = courses.pricingOptions.find(o =>
            o.isActive && o.prices.some(p => (p.duration || p.durationDays) === durationVal)
        );
        return opt?.pricingType === "MINUTES" ? "min" : "days";
    };

    // Pre-fill if logged in
    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                email: user.email || "",
                phone: user.phone || "+91 ",
            });
        }
    }, [user]);

    // ── Fetch logic (unchanged) ────────────────────────────────────
    useEffect(() => {
        fetchDurations();
    }, [coursesId]);

    useEffect(() => {
        if (selectedDuration) {
            setSelectedStayType(null);
            setPriceData(null);
            fetchStayTypes();
        } else {
            setStayTypes([]);
            setSelectedStayType(null);
            setPriceData(null);
        }
    }, [selectedDuration]);

    useEffect(() => {
        if (selectedDuration && selectedStayType) {
            const stay = stayTypes.find((s) => s.stayType === selectedStayType);
            if (stay?.pax !== null && !selectedPax) return;
            fetchPrice();
        } else {
            setPriceData(null);
        }
    }, [selectedDuration, selectedStayType, selectedPax, stayTypes, isAc]);

   const fetchDurations = async () => {
    try {
        const res = await coursesApi.getPublicAvailableDurations(coursesId);
        const data = res.data || [];
        setDurations(data);
        
        if (data.length === 0) {
            setNoPlansAvailable(true);
        } else {
            setNoPlansAvailable(false);
            setSelectedDuration(data[0]);
        }
    } catch (err) {
        console.error(err);
        setError(t("errors.load_durations"));
        setNoPlansAvailable(true);
    }
};
 const fetchStayTypes = async () => {
    try {
        const res = await coursesApi.getPublicAvailableStayTypes(coursesId, selectedDuration,language);
        const rawData = res.data || [];

        // Transform labels **and use the transformed array**
        const localizedStayTypes = rawData.map(item => ({
            ...item,
            label: getLocalizedLabel(item.label, language),
        }));

        setStayTypes(localizedStayTypes);   // ← important: use localized version

        if (localizedStayTypes.length === 0) {
            setNoPlansAvailable(true);
        } else {
            setNoPlansAvailable(false);
            setSelectedStayType(localizedStayTypes[0].stayType);
            setSelectedPax(localizedStayTypes[0].pax ?? null);
        }
    } catch (err) {
        console.error(err);
        setError(t('errors.load_stay_types'));
        setNoPlansAvailable(true);
    }
};

    const fetchPrice = async () => {
        setLoading(true);
        setError(null);
        try {
            const criteria = {
                durationDays: selectedDuration,
                stayType: selectedStayType,
            };

            if (!isMinutesPricing) {
                criteria.isAc = isAc;
            }

            if (selectedPax) criteria.pax = selectedPax;

            const res = await coursesApi.resolvePublicPrice(coursesId, criteria, language);
            setPriceData(res.data);
        } catch (err) {
            console.error(err);
            setPriceData({
                courses: { name: courses?.name || "Program" },
                price: { durationDays: selectedDuration },
                pricingOption: { label: selectedStayType, pax: selectedPax },
                totalAmount: 0,
                isAc: isAc,
            });
        } finally {
            setLoading(false);
        }
    };

    // ── Form handlers ──────────────────────────────────────────────
    const formatPhoneNumber = (value) => {
        let digits = value.replace(/\D/g, "");
        if (digits.startsWith("91")) digits = digits.slice(2);
        digits = digits.slice(0, 10);
        let formatted = "+91 ";
        if (digits.length > 5) formatted += `${digits.slice(0, 5)} ${digits.slice(5)}`;
        else formatted += digits;
        return formatted;
    };

    const handleInputChange = (e) => {
        let { name, value } = e.target;
        if (name === "phone") {
            value = formatPhoneNumber(value);
        }
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (serverErrors[name] || serverErrors[`customer.${name}`]) {
            setServerErrors((prev) => {
                const next = { ...prev };
                delete next[name];
                delete next[`customer.${name}`];
                return next;
            });
        }
    };

    // ── Main Enrollment Handler – ab PROGRAM ke liye set kiya ──
    const handleEnrollmentSubmit = async (e) => {
        e.preventDefault();

        const phoneDigits = formData.phone.replace(/\D/g, "");
        if (phoneDigits.length !== 12) {
            setServerErrors({ phone: t('errors.invalid_phone') });
            toast.error("Invalid phone number");
            return;
        }

        if (!agreedToTerms) {
            toast.error(t('errors.terms_required'));
            return;
        }

        setIsProcessing(true);
        setServerErrors({});
        setEnrollError(null);
        setEnrolling(true);

        try {
            const payload = {
                itemId: coursesId,                    
                itemType: "program",                  
                title: courses?.name || priceData?.courses?.name || "Program",
                price: priceData?.totalAmount || 0,
                customerInfo: {
                    firstName: formData.firstName.trim(),
                    lastName: formData.lastName.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                },
                note: `Website Program Enrollment: ${courses?.name || "Program"} (${selectedDuration} ${getDurationLabel(selectedDuration)}, ${selectedStayType}${isAc ? ' (AC)' : ' (Non-AC)'}${selectedPax ? ` - ${selectedPax} pax` : ""})`
            };

            // Yeh tumhara exact working API call hai
            const res = await api.post("/site/shopify/draft-orders", payload);

            if (res.data?.success) {
                setIsSuccess(true);
                setEnrollSuccess(true);
                toast.success("Program enrollment request sent successfully! Check your email.");
                setShowEnrollModal(false);
            } else {
                throw new Error(res.data?.message || "Enrollment failed");
            }
        } catch (err) {
            console.error("Enrollment failed:", err);
            const errorMsg =
                err.response?.data?.message ||
                err.message ||
                t('errors.enrollment_failed');
            setEnrollError(errorMsg);
            toast.error(errorMsg);

            if (err.response?.data?.errors) {
                setServerErrors(err.response.data.errors);
            }
        } finally {
            setIsProcessing(false);
            setEnrolling(false);
        }
    };

    const handleEnrollClick = () => {
        if (!user) {
            setShowAuthModal(true);
            return;
        }

        if (!agreedToTerms) {
            toast.error(t('errors.terms_required'));
            return;
        }

        setShowEnrollModal(true);
    };

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (showEnrollModal) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
        } else {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        };
    }, [showEnrollModal]);

    

    return (
        <>
            <div className="bg-white rounded-3xl shadow-xl p-7 lg:p-8 border border-gray-100">

                {noPlansAvailable ? (
                // ── CONSULTATION MODE ──
                <div className="py-10 px-2 text-center space-y-4">
                     <div className="flex items-center gap-3 mb-6">
                    <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center">
                        <DollarSign className="text-green-700" size={22} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{t('common.choose_your_plan') || 'Choose Your Plan'}</h2>
                </div>
                    
                    <h2 className="text-2xl font-bold text-gray-900">
                    {t('common.As_per_consultation') || ' As per consultation'}
                    </h2>
                      {/* Terms */}
  <label className="flex items-center justify-center gap-3 text-sm text-gray-700 cursor-pointer mt-6">
    <input
      type="checkbox"
      checked={agreedToTerms}
      onChange={() => setAgreedToTerms(!agreedToTerms)}
      className="w-5 h-5 accent-green-700 rounded"
    />
     {t('common.terms_agree')||'I agree to the'}{" "}
    <a href="/terms" className="text-green-700 underline font-medium hover:text-green-800">
      {t('common.terms_conditions')||'Terms & Conditions'}
    </a>
  </label>

  {/* Enroll Button */}
  <button
    onClick={handleEnrollClick}
    disabled={!agreedToTerms}
    className={`mt-4 px-8 py-4 rounded-lg font-bold text-lg transition-all shadow-md
      ${agreedToTerms
        ? "bg-green-900 text-white hover:bg-green-800"
        : "bg-gray-200 text-gray-500 cursor-not-allowed"
      }`}
  >
    {t('common.commonenroll_now')||'Enroll Now '}<ArrowRight className="inline ml-2" size={18} />
  </button>
                    
                </div>
            ) : (
                // ── NORMAL PRICING UI ──
                <>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center">
                            <DollarSign className="text-green-700" size={22} />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {durations.length > 0 ? t('common.choose_your_plan') || 'Choose Your Plan' : t('common.loading_plans') || 'Loading Plans...'}
                        </h2>
                    </div>

                {/* Duration */}
                <div className="space-y-3 mb-6">
                    <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <Calendar size={15} />{t('common.duration') || 'Duration'} 
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {durations.map((d) => (
                            <button
                                key={d}
                                onClick={() => setSelectedDuration(d)}
                                className={`py-3 px-4 rounded-lg text-sm font-bold transition-all
                  ${selectedDuration === d
                                        ? "bg-green-900 text-white shadow-md"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                {d} {getDurationLabel(d)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4 mb-7">

                    {/* AC Toggle - Moved to Top */}
                    {!isMinutesPricing && hasAc && hasNonAc && (
                        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isAc ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>
                                    <span className="text-xs font-bold">{t("common.ac")||'AC'}</span>
                                </div>
                                <span className="font-bold text-gray-700">{t('common.ac_room')||'AC Room'}</span>
                            </div>
                            <button
                                onClick={() => setIsAc(!isAc)}
                                className={`relative w-12 h-6 rounded-full transition-colors ${isAc ? 'bg-green-600' : 'bg-gray-300'}`}
                            >
                                <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${isAc ? 'translate-x-6' : ''}`} />
                            </button>
                        </div>
                    )}

                    {filteredStayTypes.length > 0 && (
                        <>
                            <motion.div
                                className="space-y-2.5"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.3 }}
                            >
                                <AnimatePresence mode="popLayout">
                                    {filteredStayTypes.map((st) => {
                                        console.log("Label type:", typeof st.label, st.label);
                                        const isActive =
                                            selectedStayType === st.stayType &&
                                            (st.pax === null || selectedPax === st.pax);

                                        return (
                                            <motion.button
                                                key={`${st.stayType}-${st.pax ?? "single"}-${st.isAc ? t("common.ac") : t("common.non_ac")}`}
                                                layout
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.2 }}
                                                onClick={() => {
                                                    setSelectedStayType(st.stayType);
                                                    setSelectedPax(st.pax);
                                                }}
                                                className={`w-full p-4 rounded-2xl border-2 text-left transition-all
                      ${isActive
                                                        ? "border-green-600 bg-green-50/70"
                                                        : "border-gray-200 hover:border-gray-300"
                                                    }`}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="font-bold text-gray-900">
                                                        {st.label || 'Plan'}
                                                        </div>
                                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                                            {st.stayIncluded && <Badge text={t("common.stay")}color="green" />}
                                                            {st.mealsIncluded && <Badge text={t("common.meals")} color="blue" />}
                                                            {st.housekeepingIncluded && <Badge text={t("common.housekeeping")} color="purple" />}
                                                           {st.pax && <Badge text={`${st.pax} ${t("common.pax")}`} color="amber" />}
                                                        </div>  
                                                    </div>
                                                    {isActive && (
                                                        <motion.div
                                                            initial={{ scale: 0 }}
                                                            animate={{ scale: 1 }}
                                                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                                        >
                                                            <CheckCircle className="text-green-600 mt-1" size={20} />
                                                        </motion.div>
                                                    )}
                                                </div>
                                            </motion.button>
                                        );
                                    })}
                                </AnimatePresence>
                            </motion.div>
                        </>
                    )}

                    {/* Price / Loading / Error */}
                    {loading && (
                        <div className="py-10 flex justify-center">
                            <Loader className="animate-spin text-green-600" size={36} />
                        </div>
                    )}

                    {error && !loading && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {priceData && !loading && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="bg-green-50 border border-green-100 rounded-2xl p-6 space-y-5 shadow-sm"
                        >
                            {/* Summary Header */}
                            <div className="space-y-3 pb-4 border-b border-green-200">
                                <div className="flex justify-between text-gray-700 font-medium">
                                    <span>{t('common.duration') || 'Duration'}</span>
                                    <span className="font-semibold">
                                        {priceData.price?.durationDays || selectedDuration} {priceData.pricingOption.pricingType === "MINUTES" ? "min" : "days"}
                                    </span>
                                </div>
                                <div className="flex justify-between text-gray-700 font-medium">
                                    <span>{t('common.selected_plan')||'Selected Plan'}</span>
                                    <span className="font-semibold">
                   {priceData?.pricingOption?.label || 
     stayTypes.find(s => s.stayType === selectedStayType)?.label || 
     selectedStayType || 
     'Plan'}
                </span>
                                </div>
                                {priceData.pricingOption?.pax && (
                                    <div className="flex justify-between text-gray-700 font-medium">
                                        <span>{t('common.persons')||'Persons'}</span>
                                        <span className="font-semibold">{priceData.pricingOption.pax}</span>
                                    </div>
                                )}
                                {!isMinutesPricing && (
                                    <div className="flex justify-between text-gray-700 font-medium">
                                        <span>{t('common.room_type')||'Room Type'}</span>
                                        <span className="font-semibold">{isAc ? t("common.ac") : t("common.non_ac")}</span>
                                    </div>
                                )}
                            </div>

                            {/* Detailed Breakdown */}
                            {priceData.price?.priceBreakdown && priceData.price.priceBreakdown.length > 0 ? (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-bold uppercase tracking-wide text-green-800">
                                       {t('common.price_breakdown')||' Price Breakdown'}
                                    </h4>
                                    <div className="space-y-2.5 text-sm">
                                        {priceData.price.priceBreakdown.map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center py-1.5 border-b border-green-100 last:border-none"
                                            >
                                                <span className="text-gray-700">{item.serviceName || item.name || "Service"}</span>
                                                <span className="font-medium text-gray-900">
                                                    ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm text-gray-600 italic">
                                    {t('common.price_breakdown_not_available')||'Detailed breakdown not available'}
                                </div>
                            )}

                            {/* Total */}
                            <div className="pt-4 border-t border-green-200">
                                <div className="flex justify-between items-end">
                                    <span className="text-lg font-bold text-gray-900">{t('common.total_amount')||'Total Amount'}</span>
                                    <div className="text-right">
                                        {priceData.price?.discountedAmount &&
                                            priceData.price.discountedAmount < priceData.price.amount ? (
                                            <>
                                                <span className="font-semibold block text-sm text-gray-500 line-through">
                                                    ₹{Number(priceData.price.amount).toLocaleString("en-IN")}
                                                </span>
                                                <span className="text-3xl text-green-900 font-bold">
                                                    ₹{Number(priceData.totalAmount || 0).toLocaleString("en-IN")}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-3xl text-green-900 font-bold">
                                                ₹{Number(priceData.totalAmount || 0).toLocaleString("en-IN")}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Optional: any discount message or note */}
                            {priceData.price?.discountPercentage > 0 && (
                                <p className="text-sm text-green-700 font-medium text-center mt-2">
                                    {priceData.price.discountPercentage}% {t('common.discount_applied')||'discount applied'}
                                </p>
                            )}
                        </motion.div>
                    )}

                    {/* Terms + Enroll Button */}
                    {priceData && !loading && (
                        <div className="mt-7 space-y-5">
                            <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={() => setAgreedToTerms(!agreedToTerms)}
                                    className="w-5 h-5 accent-green-700 rounded"
                                />
                                {t('common.terms_agree')||'I agree to the'}{" "}
                                <a href="/terms" className="text-green-700 underline font-medium hover:text-green-800">
                                    Terms & Conditions
                                </a>
                            </label>

                            <button
                                onClick={handleEnrollClick}
                                disabled={!agreedToTerms || loading}
                                className={`w-full py-4 rounded-lg font-bold text-lg tracking-wide transition-all shadow-md
                ${agreedToTerms
                                        ? "bg-green-900 text-white hover:bg-green-800"
                                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    }`}
                            >
                                Enroll Now <ArrowRight className="inline ml-2" size={18} />
                            </button>
                        </div>
                    )}
                </div>
                </>
            )}
            </div>

            {/* ── ENROLLMENT MODAL ─────────────────────────────────────────── */}
            <AnimatePresence>
                {showEnrollModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowEnrollModal(false)}
                            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ scale: 0.94, y: 30, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.94, y: 20, opacity: 0 }}
                            className="z-50 mt-10 relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <div className="bg-green-900 text-white p-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold">{t('program.enrollment')||'Program Enrollment'}</h2>
                                <button
                                    onClick={() => setShowEnrollModal(false)}
                                    className="p-2 hover:bg-white/15 rounded-full transition"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            {isSuccess ? (
                                <div className="p-10 text-center space-y-6">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-20 h-20 bg-green-100 text-green-800 rounded-full flex items-center justify-center mx-auto"
                                    >
                                        <CheckCircle size={44} />
                                    </motion.div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900">{t('program.request_received')||' Request Received!'}</h3>
                                        <p className="text-gray-600 mt-3">
                                            {t('program.thank_you_message_1')||'Thank you for choosing'} <strong>{courses?.name || "this program"}</strong>.<br />
                                           {t('program.thank_you_message_2')||' Our team will contact you shortly.'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setShowEnrollModal(false)}
                                        className="w-full py-4 bg-green-900 text-white rounded-lg font-bold hover:bg-green-800 transition"
                                    >
                                        {t('common.close')||'Close'}
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleEnrollmentSubmit} className="p-7 lg:p-8 space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">{t('form.first_name')||'First Name'}</label>
                                            <input
                                                required
                                                name="firstName"
                                                value={formData.firstName}
                                                onChange={handleInputChange}
                                                className={`w-full px-4 py-3 bg-gray-50 rounded-xl border font-medium
                                                    ${serverErrors.firstName || serverErrors["customer.first_name"] ? "border-red-400" : "border-transparent"}`}
                                            />
                                            {(serverErrors.firstName || serverErrors["customer.first_name"]) && (
                                                <p className="text-xs text-red-600 ml-1 mt-1">
                                                    {serverErrors.firstName || serverErrors["customer.first_name"]}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">{t('form.last_name')||'Last Name'}</label>
                                            <input
                                                required
                                                name="lastName"
                                                value={formData.lastName}
                                                onChange={handleInputChange}
                                                className={`w-full px-4 py-3 bg-gray-50 rounded-xl border font-medium
                          ${serverErrors.lastName || serverErrors["customer.last_name"] ? "border-red-400" : "border-transparent"}`}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">{t('form.email')||'Email'}</label>
                                        <input
                                            required
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className={`w-full px-4 py-3 bg-gray-50 rounded-xl border font-medium
                        ${serverErrors.email || serverErrors["customer.email"] ? "border-red-400" : "border-transparent"}`}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">{t('form.phone_number')||'Phone Number'}</label>
                                        <input
                                            required
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className={`w-full px-4 py-3 bg-gray-50 rounded-xl border font-medium
                        ${serverErrors.phone || serverErrors["customer.phone_number"] ? "border-red-400" : "border-transparent"}`}
                                        />
                                        {(serverErrors.phone || serverErrors["customer.phone_number"]) && (
                                            <p className="text-xs text-red-600 ml-1 mt-1">
                                                {serverErrors.phone || serverErrors["customer.phone_number"]}
                                            </p>
                                        )}
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl text-sm">
                                        <p className="font-semibold mb-1">{t('common.selected_plan')||'Selected Plan'}</p>
                                        <p className="text-gray-700">
    {selectedDuration} {getDurationLabel(selectedDuration)} •{' '}
    {priceData?.pricingOption?.label 
        ? getLocalizedLabel(priceData.pricingOption.label, language)
        : (stayTypes.find(s => s.stayType === selectedStayType)?.label || selectedStayType || 'Plan')}
    {selectedPax ? ` • ${selectedPax} person${selectedPax > 1 ? "s" : ""}` : ""}
</p>
                                        <p className="text-xl font-bold text-green-700 mt-2">
                                            ₹{priceData?.totalAmount?.toLocaleString("en-IN") || "—"}
                                        </p>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isProcessing}
                                        className="w-full py-4 bg-green-900 text-white rounded-lg font-bold hover:bg-green-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20} />
                                                {t('common.loading')|| t("common.processing")}
                                            </>
                                        ) : (
                                            t("program.confirm_enrollment")
                                        )}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── LOGIN / SIGNUP MODAL ── */}
            <AuthModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                initialView="login"
            />
        </>
    );
};

const Badge = ({ text, color = "green" }) => {
    const colors = {
        green: "bg-green-100 text-green-700",
        blue: "bg-green-100 text-green-700",
        purple: "bg-green-100 text-green-700",
        amber: "bg-green-100 text-green-700",
    };
    return (
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${colors[color]}`}>
            {text}
        </span>
    );
};

export default DynamicPricingSelector;