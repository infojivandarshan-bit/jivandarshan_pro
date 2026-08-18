import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  Video,
  Loader,
  AlertCircle,
  CheckCircle,
  Check,
  User,
  Globe,
  IndianRupee,
  ArrowLeft
} from "lucide-react";
import { format, isAfter } from "date-fns";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;

const EventDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();
  const { user, token } = useAuth();
  const { t, language } = useLanguage();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInCart, setIsInCart] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [checkingRegistration, setCheckingRegistration] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [existingEnrollment, setExistingEnrollment] = useState(null);
  const [enrollSuccess, setEnrollSuccess] = useState(false);
  const [enrollError, setEnrollError] = useState(null);
  const [enrollForm, setEnrollForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  // Fetch event
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/site/event/${slug}?lang=${language || 'en'}`);
        if (!res.ok) throw new Error("Event not found");
        const data = await res.json();
        setEvent(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [slug, language]);

  // Check cart status
  useEffect(() => {
    if (event?._id) {
      setIsInCart(cart.some((item) => item.id === event._id));
    }
  }, [cart, event]);

  useEffect(() => {
    if (!user) return;
    setEnrollForm((prev) => ({
      ...prev,
      firstName: user.firstName || prev.firstName,
      lastName: user.lastName || prev.lastName,
      email: user.email || prev.email,
    }));
  }, [user]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("enroll_customer_info") || "null");
      if (saved && typeof saved === "object") {
        setEnrollForm((prev) => ({
          ...prev,
          firstName: prev.firstName || saved.firstName || "",
          lastName: prev.lastName || saved.lastName || "",
          email: prev.email || saved.email || "",
          phone: prev.phone || saved.phone || "",
        }));
      }
    } catch {}
  }, []);

  // Check if user already registered for this event
  useEffect(() => {
    const checkRegistration = async () => {
      if (!token || !event?._id) return;

      setCheckingRegistration(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/site/enrollments/my-enrollments`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) return;
        const data = await res.json();
        const list = data?.data || [];

        const found = list.find((enroll) => {
          if (enroll?.type !== "event") return false;
          const enrollEventId = enroll?.event?._id || enroll?.item?._id || null;
          return String(enrollEventId) === String(event._id);
        });

        if (found) {
          setAlreadyRegistered(true);
          setExistingEnrollment(found);
        } else {
          setAlreadyRegistered(false);
          setExistingEnrollment(null);
        }
      } catch (err) {
        // ignore
      } finally {
        setCheckingRegistration(false);
      }
    };

    checkRegistration();
  }, [token, event?._id]);

  // ==================== IMPROVED getStatus & isAvailable ====================
  const getStatus = () => {
    if (event?.status === "closed") return t("event_detail.closed") || "Closed";
    if (isAfter(new Date(), new Date(event?.endDate || event?.startDate))) {
      return t("event_detail.past") || "Past";
    }
    return t("event_detail.upcoming") || "Upcoming";
  };

  const status = getStatus();

  // Improved availability calculation
  const totalSeats = event?.totalSeats || 0;
  const bookedSeats = event?.bookedSeats || 0;
  const availableSeats = totalSeats > 0 ? totalSeats - bookedSeats : 999; // 999 means unlimited

  const isPastEvent = isAfter(new Date(), new Date(event?.endDate || event?.startDate || Date.now()));
  const isClosedEvent = event?.status === "closed";

  const isAvailable = !isPastEvent && !isClosedEvent && (totalSeats === 0 || availableSeats > 0);

  const price = event?.price || 0;
  const discountedPrice = event?.discountedPrice || null;

  const handleAddToCart = () => {
    if (!event) return;

    addToCart({
      id: event._id,
      title: event.name,
      price: event.discountedPrice || event.price || 0,
      image: event.thumbnail ? `${API_URL}${event.thumbnail}` : "/placeholder-event.jpg",
      quantity: 1,
      type: "event",
      startDate: event.startDate,
      isOnline: event.isOnline,
    });
    setIsInCart(true);
  };

  const handleEnrollInputChange = (e) => {
    const { name, value } = e.target;
    setEnrollForm((prev) => ({ ...prev, [name]: value }));
  };

  const loadCashfree = async () => {
    if (window.Cashfree) return window.Cashfree;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.onload = () => resolve(window.Cashfree);
      script.onerror = () => resolve(null);
      document.body.appendChild(script);
    });
  };

  const handleOnlinePayment = async (payload) => {
    try {
      const res = await api.post("/site/shopify/draft-orders", {
        ...payload,
        initiateCashfree: true
      });

      if (!res.data?.success) {
        toast.error(res.data?.message || "Failed to initiate payment");
        setEnrolling(false);
        return;
      }

      const { paymentSessionId, cashfreeOrderId, draftOrderId } = res.data;
      if (!paymentSessionId) {
        const message = res.data?.message || "Payment session id is missing.";
        setEnrollError(message);
        toast.error(message);
        setEnrolling(false);
        return;
      }
      
      const CashfreeInit = await loadCashfree();
      if (!CashfreeInit) {
        toast.error("Failed to load Cashfree SDK");
        setEnrolling(false);
        return;
      }

      const cashfree = CashfreeInit({
        mode: "production", // Or "production" based on env
      });

      let checkoutOptions = {
        paymentSessionId: paymentSessionId,
        redirectTarget: "_modal",
      };

      cashfree.checkout(checkoutOptions).then(async (result) => {
        if (result.error) {
          toast.error(result.error.message || "Payment Failed");
          setEnrolling(false);
        }
        if (result.paymentDetails) {
          try {
            const verifyRes = await api.post("/site/shopify/cashfree/verify", {
              order_id: cashfreeOrderId,
              draftOrderId,
            });
            if (verifyRes.data?.success) {
              const successOrder = {
                ...verifyRes.data,
                success: true,
                total_amount: Number(event?.discountedPrice || event?.price || 0),
                paymentMethod: "online",
                itemType: "event",
                orderType: "event",
                title: event?.name,
                eventName: event?.name,
                eventSlug: event?.slug || slug,
              };

              toast.success("Registration successful!");
              setEnrollSuccess(true);
              setShowEnrollModal(false);
              try {
                localStorage.setItem("enroll_customer_info", JSON.stringify(payload.customerInfo));
                localStorage.setItem("last_checkout_success", JSON.stringify(successOrder));
              } catch {}
              navigate("/checkout-success", {
                state: {
                  order: successOrder,
                },
              });
            } else {
              toast.error("Verification failed");
            }
          } catch (err) {
            toast.error("Payment verification failed");
          } finally {
            setEnrolling(false);
          }
        }
      });
    } catch (error) {
      console.error("Online payment error:", error);
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to start online payment";
      setEnrollError(message);
      toast.error(message);
      setEnrolling(false);
    }
  };

  const submitEnrollment = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!event) return;

    if (!enrollForm.firstName?.trim() || !enrollForm.phone?.trim()) {
      toast.error("Please fill First name and Phone");
      return;
    }

    setEnrolling(true);
    setEnrollSuccess(false);
    setEnrollError(null);

    const isPaid = Number(event.discountedPrice || event.price || 0) > 0;

    const payload = {
      itemId: event._id,
      itemType: "event",
      title: event.name,
      price: event.discountedPrice || event.price || 0,
      customerInfo: {
        firstName: enrollForm.firstName.trim(),
        lastName: enrollForm.lastName.trim(),
        email: enrollForm.email.trim(),
        phone: enrollForm.phone.trim(),
      },
      note: `Event Enrollment: ${event.name}`,
    };

    if (isPaid) {
      await handleOnlinePayment(payload);
      return;
    }

    try {
      const res = await api.post("/site/shopify/draft-orders", payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.data?.success) {
        if (res.data?.alreadyRegistered) {
          setAlreadyRegistered(true);
          setExistingEnrollment(res.data?.enrollment || null);
        }
        const successOrder = {
          ...res.data,
          success: true,
          total_amount: Number(event.discountedPrice || event.price || 0),
          paymentMethod: "free",
          itemType: "event",
          orderType: "event",
          title: event.name,
          eventName: event.name,
          eventSlug: event.slug || slug,
        };
        setEnrollSuccess(true);
        try {
          localStorage.setItem("enroll_customer_info", JSON.stringify(payload.customerInfo));
          localStorage.setItem("last_checkout_success", JSON.stringify(successOrder));
        } catch {}
        toast.success(res.data?.message || "Enrollment request created");
        setShowEnrollModal(false);
        navigate("/checkout-success", {
          state: {
            order: successOrder,
          },
        });
      } else {
        const msg = res.data?.message || "Failed to enroll";
        setEnrollError(msg);
        toast.error(msg);
      }
    } catch (err) {
      console.error("Event enrollment error:", err);
      const msg = err.response?.data?.message || "Failed to enroll";
      setEnrollError(msg);
      toast.error(msg);
    } finally {
      setEnrolling(false);
    }
  };

  const handleEnrollNow = async () => {
    if (alreadyRegistered) {
      toast.success(t("event_detail.already_registered") || "You are already registered for this event");
      return;
    }
    if (!isAvailable) {
      toast.error("Event not available for enrollment");
      return;
    }

    // Guest users should always complete details/payment from the popup.
    if (!user) {
      setEnrollSuccess(false);
      setEnrollError(null);
      setShowEnrollModal(true);
      return;
    }

    // Logged-in users can continue directly if their required info is already available.
    if (!enrollForm.firstName?.trim() || !enrollForm.phone?.trim()) {
      setEnrollSuccess(false);
      setEnrollError(null);
      setShowEnrollModal(true);
      return;
    }

    await submitEnrollment();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Helmet>
          <title>{t("event_detail.loading") || "Loading Event..."} | Jivan Darshan NDS</title>
        </Helmet>
        <Loader className="w-12 h-12 text-green-700 animate-spin" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-red-600 mb-4">{t("event_detail.event_not_found") || "Event not found"}</h1>
        <button
          onClick={() => navigate("/events")}
          className="mt-4 px-6 py-3 bg-green-900 text-white rounded-full hover:bg-green-800"
        >
          {t("event_detail.back_to_events") || "Back to Events"}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen">
        <Helmet>
          <title>{`${event.name} - Jivan Darshan | New Diet System`}</title>
          <meta name="description" content={event.description?.slice(0, 160) || "Join the " + event.name + " event with Jivan Darshan NDS."} data-rh="true" />
          <link rel="canonical" href={window.location.origin + "/events/" + (event.slug || slug)} />
          <meta property="og:title" content={event.name} />
          <meta property="og:image" content={event.thumbnail ? `${API_URL}${event.thumbnail}` : "/placeholder-event.jpg"} />
        </Helmet>
        <div className="max-w-6xl mx-auto px-4 pt-8 py-4">
          <Link to="/events" className="inline-flex items-center gap-2 text-green-900 hover:text-green-700 font-medium">
            <ArrowLeft size={20} />
            {t("event_detail.back_to_events") || "Back to Events"}
          </Link>
        </div>
        <div className="max-w-6xl mx-auto px-4 lg:px-6 pb-6 space-y-12">
          {/* Banner Image */}
          <div className="rounded-lg overflow-hidden shadow-lg mb-8 lg:mb-10">
            <img
              src={`${API_URL}${event.thumbnail || "/placeholder-event.jpg"}`}
              alt={event.name}
              className="w-full h-96 md:h-[28rem] object-cover"
              onError={(e) => (e.target.src = "https://via.placeholder.com/1200x500?text=Event+Image")}
            />
          </div>

          {/* Title & Description */}
          <div className="space-y-4 text-left mb-6 lg:mb-10">
            <h1 className="text-2xl md:text-5xl font-bold text-green-900">{event.name}</h1>
            {event.subtitle && (
              <p className="text-green-700 font-medium text-xl">{event.subtitle}</p>
            )}
            {/* <p className="text-gray-700 text-base md:text-lg">{event.description}</p> */}
          </div>

          {/* Event Details */}
          <div className="bg-green-50 p-6 md:p-8 rounded-2xl shadow-sm space-y-6 mb-8 lg:mb-10">
            <h2 className="text-2xl font-semibold text-green-900 mb-4">{t("event_detail.event_details") || "Event Details"}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6 text-gray-700">
              <li className="flex items-center gap-3">
                <User size={20} className="text-green-900" />
                <div>
                  <strong>{t("event_detail.instructors") || "Instructors"}:</strong>
                  <div>{event.instructors?.[0]?.name}</div>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <Clock size={20} className="text-green-900 mt-1" />
                <div>
                  <strong>{t("event_detail.time") || "Time"}:</strong>
                  <div>
                    {format(new Date(event.startDate), "hh:mm a")} –{" "}
                    {format(new Date(event.endDate), "hh:mm a")}
                  </div>
                </div>
              </li>

              <li className="flex items-center gap-3">
                {event.isOnline ? (
                  <Video size={22} className="text-green-900 mt-1" />
                ) : (
                  <MapPin size={22} className="text-green-900 mt-1" />
                )}
                <div>
                  <strong>{event.isOnline ? t("event_detail.mode") || "Mode" : t("event_detail.location") || "Location"}:</strong>
                  <div>
                    {event.isOnline ? t("event_detail.online_event") || "Online Event" : event.address || t("event_detail.venue_tba") || "Venue to be announced"}
                  </div>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-900 mt-1" />
                <div>
                  <strong>{t("event_detail.status") || "Status"}:</strong>
                  <div>{status}</div>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Globe size={20} className="text-green-900 mt-1" />
                <div>
                  <strong>{t("event_detail.language") || "Language"}:</strong>
                  <div>{event.language || "English"}</div>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <CalendarDays size={22} className="text-green-900 mt-1" />
                <div>
                  <strong>{t("event_detail.date") || "Date"}:</strong>
                  <div>
                    {format(new Date(event.startDate), "MMMM d, yyyy")}
                    {event.endDate && ` – ${format(new Date(event.endDate), "MMMM d, yyyy")}`}
                  </div>
                </div>
              </li>

              <li className="flex items-center gap-3">
                <IndianRupee size={20} className="text-green-900" />
                <span>
                  <strong>{t("event_detail.price") || "Price"}:</strong>{" "}
                  {event.priceType === "free" ? (
                    <span className="text-green-800 font-semibold"> {t('common.free') !== 'common.free' ? t('common.free') : 'Free'}</span>
                  ) : Number(event.price ?? 0) === 0 ? (
                    <span className="text-green-800 font-semibold"> {t('common.As_per_consultation') || ' As per consultation'}</span>
                  ) : discountedPrice ? (
                    <>
                      <span className="text-green-900 font-semibold">
                        ₹{Number(event.discountedPrice).toLocaleString("en-IN")}
                      </span>
                      <span className="ml-2 text-sm text-gray-400 line-through">
                        ₹{Number(event.price).toLocaleString("en-IN")}
                      </span>
                      <span className="ml-2 text-sm text-green-700 font-medium">
                        (
                        {Math.round(
                          ((Number(event.price) - Number(event.discountedPrice)) / Number(event.price)) * 100
                        )}
                        % OFF)
                      </span>
                    </>
                  ) : (
                    <span className="text-green-900 font-semibold">
                      ₹{Number(price).toLocaleString("en-IN")}
                    </span>
                  )}
                </span>
              </li>
            </ul>
          </div>

          {/* About / Long Description */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 lg:mb-10">
            <h3 className="text-xl font-semibold text-green-900 mb-4">{t("event_detail.about_event") || "About This Event"}</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {event.longDescription || event.description || t("event_detail.no_description") || "No detailed description available."}
            </p>
          </div>

          {/* Highlights */}
          {event.highlights?.length > 0 && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-4 lg:mb-10">
              <h3 className="text-xl font-semibold text-green-900 mb-4">{t("event_detail.highlights") || "Highlights"}</h3>
              <ul className="space-y-3 text-gray-700">
                {event.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check size={18} className="text-green-700 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-3 lg:gap-6 mb-6 lg:mb-10">
            {/* <button
              onClick={handleAddToCart}
              disabled={isInCart || !isAvailable}
              className={`flex-1 py-4 rounded-lg font-bold text-lg transition-all shadow-lg ${isInCart || !isAvailable
                ? "bg-green-100 text-green-900 cursor-not-allowed"
                : "bg-green-900 text-white hover:bg-green-800"
                }`}
            >
              {isInCart ? t("event_detail.added_to_cart") || "Added to Cart" : !isAvailable ? t("event_detail.not_available") || "Not Available" : t("event_detail.add_to_cart") || "Add to Cart"}
            </button> */}

            <button
              onClick={handleEnrollNow}
              disabled={!isAvailable || enrolling || checkingRegistration || alreadyRegistered}
              className={`flex-1 py-4 rounded-lg font-bold text-lg transition-all shadow-xl
            ${!isAvailable || enrolling || checkingRegistration || alreadyRegistered
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-green-900 text-white hover:bg-green-800"
                }
          `}
            >
              {alreadyRegistered
                ? t("event_detail.already_registered") || "Already Registered"
                : Number(discountedPrice ?? price ?? 0) === 0
                  ? t("event_detail.enroll_now") || "Enroll Now"
                  : t("event_detail.register_now") || "Register Now"}
            </button>
          </div>

          {alreadyRegistered && (
            <div className="mb-6 flex items-center justify-between gap-3 bg-green-50 border border-green-100 rounded-lg px-4 py-3">
              
              <button
                type="button"
                onClick={() => navigate("/my-enrollments")}
                className="text-sm font-black text-green-900 hover:underline whitespace-nowrap"
              >
                {t("event_detail.view_my_enrollments") || "View My Enrollments"}
              </button>
            </div>
          )}

          {(enrolling || enrollSuccess || enrollError) && (
            <div className="mb-6">
              {enrolling && (
                <p className="text-sm font-semibold text-gray-600">Submitting enrollment...</p>
              )}
              {enrollSuccess && (
                <p className="text-sm font-semibold text-green-700">Enrollment request submitted successfully.</p>
              )}
              {enrollError && (
                <p className="text-sm font-semibold text-red-600">{enrollError}</p>
              )}
            </div>
          )}

          {/* Back */}
          <div className="text-center">
            <button
              onClick={() => navigate("/events")}
              className="px-6 py-3 border border-green-900 text-green-900 rounded-lg font-semibold hover:bg-green-900 hover:text-white transition"
            >
              {t("event_detail.back_to_events") || "Back to Events"}
            </button>
          </div>

          {/* Enrollment Modal */}
          {showEnrollModal && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-green-900">
                    {Number(discountedPrice ?? price ?? 0) === 0
                      ? (t("event_detail.enroll_now") || "Enroll Now")
                      : (t("event_detail.register_now") || "Register Now")}
                  </h3>
                  <button
                    type="button"
                    onClick={() => !enrolling && setShowEnrollModal(false)}
                    className="px-3 py-1 rounded-lg hover:bg-gray-100 text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  {event?.name}
                </p>

                {!user && (
                  <div className="mb-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-900">
                    Please fill in your details below. Your registration and payment will be completed from this popup.
                  </div>
                )}

                <div className="mb-4 rounded-xl bg-gray-50 px-4 py-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-500">Registration Fee</span>
                    <span className="font-bold text-green-900">
                      {Number(discountedPrice ?? price ?? 0) === 0
                        ? "Free"
                        : `Rs. ${Number(discountedPrice ?? price ?? 0).toLocaleString("en-IN")}`}
                    </span>
                  </div>
                </div>

                <form onSubmit={submitEnrollment} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">First Name</label>
                      <input
                        name="firstName"
                        value={enrollForm.firstName}
                        onChange={handleEnrollInputChange}
                        className="mt-1 w-full px-4 py-3 rounded-xl bg-gray-50 outline-none"
                        placeholder="First name"
                        disabled={enrolling}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Last Name</label>
                      <input
                        name="lastName"
                        value={enrollForm.lastName}
                        onChange={handleEnrollInputChange}
                        className="mt-1 w-full px-4 py-3 rounded-xl bg-gray-50 outline-none"
                        placeholder="Last name"
                        disabled={enrolling}
                      />
                    </div>
                  </div>

                  {/* <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</label>
                    <input
                      name="email"
                      type="email"
                      value={enrollForm.email}
                      onChange={handleEnrollInputChange}
                      className="mt-1 w-full px-4 py-3 rounded-xl bg-gray-50 outline-none"
                      placeholder="you@example.com (optional)"
                      disabled={enrolling}
                    />
                  </div> */}

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Phone</label>
                    <input
                      name="phone"
                      value={enrollForm.phone}
                      onChange={handleEnrollInputChange}
                      className="mt-1 w-full px-4 py-3 rounded-xl bg-gray-50 outline-none"
                      placeholder="Phone number"
                      disabled={enrolling}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={enrolling}
                    className="w-full py-3 rounded-xl bg-green-900 text-white font-bold hover:bg-green-800 disabled:opacity-60"
                  >
                    {enrolling
                      ? "Processing..."
                      : Number(discountedPrice ?? price ?? 0) === 0
                        ? "Confirm Registration"
                        : "Proceed to Payment"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const Detail = ({ icon, label, children }) => (
  <li className="flex items-center gap-3">
    <span className="text-green-900">{icon}</span>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-medium">{children}</p>
    </div>
  </li>
);

export default EventDetail;
