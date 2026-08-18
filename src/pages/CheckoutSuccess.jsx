import React, { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { CheckCircle, ShoppingBag, ArrowRight, Package, Calendar, Home } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

export default function CheckoutSuccess() {
  const location = useLocation();
  const { clearCart } = useCart();
  const { t } = useLanguage();

  const stateData = location.state || {};
  
  let storedOrder = null;
  try {
    storedOrder = JSON.parse(localStorage.getItem("last_checkout_success") || "null");
  } catch {
    storedOrder = null;
  }

  const orderData = stateData.order || stateData || storedOrder || {};

  const isSuccess =
    Boolean(orderData?.success) ||
    Boolean(stateData?.success) ||
    Boolean(orderData?.orderId) ||
    Boolean(orderData?.id) ||
    Boolean(orderData?.draftOrderId);

  // Clear cart on success
  useEffect(() => {
    if (isSuccess) {
      clearCart();
    }
  }, [isSuccess, clearCart]);

  useEffect(() => {
    return () => {
      try {
        localStorage.removeItem("last_checkout_success");
      } catch {}
    };
  }, []);

  if (!isSuccess) {
    return (
      <section className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              {t("checkoutSuccess.noOrder")}
            </h1>
            <p className="text-gray-600 mb-6">
              We couldn’t load your order details. If you just placed an order, try again.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.assign("/cart")}
                className="px-6 py-3 border border-gray-200 rounded-full font-semibold text-gray-700 hover:bg-gray-50"
              >
                Back to Cart
              </button>
              <button
                onClick={() => window.location.assign("/")}
                className="px-6 py-3 bg-green-900 text-white rounded-full font-semibold hover:bg-green-800"
              >
                {t("checkoutSuccess.returnHome")}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== FIXED ORDER DISPLAY LOGIC ====================

  // Priority: orderName (#1061) > orderNumber > orderId > fallback
  const displayOrderNumber = 
    orderData.orderName ||                    // "#1061" ← Best (what you want to show)
    (orderData.orderNumber ? `#${orderData.orderNumber}` : null) || 
    (orderData.orderId ? `#${orderData.orderId}` : null) ||
    (orderData.id ? `#${orderData.id}` : null) ||
    `JD-${Date.now().toString().slice(-8)}`;

  // For internal use / total amount
  const totalAmount =
    orderData.total_amount ||
    orderData.totalPrice ||
    stateData.total_amount ||
    stateData.totalPrice ||
    stateData.grandTotal ||
    orderData.grandTotal ||
    0;

  const isCod =
    orderData.paymentMethod === "cod" ||
    orderData.payment_method === "cod" ||
    stateData.paymentMethod === "cod" ||
    stateData.payment_method === "cod";

  const isEventOrder =
    orderData.itemType === "event" ||
    orderData.orderType === "event" ||
    orderData.type === "event";

  const itemTitle =
    orderData.eventName ||
    orderData.title ||
    orderData.itemTitle ||
    null;

  return (
    <section className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[3rem] shadow-xl overflow-hidden border border-gray-100"
        >
          {/* Success Header */}
          <div className="bg-green-900 p-12 text-center relative overflow-hidden">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="relative z-10 inline-flex items-center justify-center w-24 h-24 bg-white rounded-full text-green-900 mb-6 shadow-2xl"
            >
              <CheckCircle size={52} />
            </motion.div>

            <h1 className="relative z-10 text-4xl font-black text-white tracking-tighter">
              {isEventOrder
                ? (t("checkoutSuccess.registrationConfirmed") || "Registration Confirmed")
                : t("checkoutSuccess.orderConfirmed")}
            </h1>
            <p className="relative z-10 text-green-100 mt-3 text-lg">
              {isEventOrder
                ? (t("checkoutSuccess.eventThankYou") || "Your event booking has been received successfully.")
                : t("checkoutSuccess.thankYou")}
            </p>
          </div>

          <div className="p-8 md:p-12 space-y-8">
            {itemTitle && (
              <div className="p-6 bg-green-50 rounded-3xl border border-green-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  {isEventOrder ? "Event" : "Order"}
                </p>
                <p className="text-2xl font-black text-gray-900">{itemTitle}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 bg-gray-50 rounded-3xl">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  {isEventOrder
                    ? (t("checkoutSuccess.registrationNumber") || "Registration Number")
                    : t("checkoutSuccess.orderNumber")}
                </p>
                <p className="text-2xl font-black text-gray-900">
                  {displayOrderNumber}
                </p>
              </div>

              <div className="p-6 bg-gray-50 rounded-3xl">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  {t("checkoutSuccess.totalAmount")}
                </p>
                <p className="text-2xl font-black text-green-900">
                  ₹{Number(totalAmount).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Rest of your component remains the same */}
            <div className="space-y-4">
              {isCod ? (
                <div className="flex items-start gap-5 p-6 bg-amber-50 rounded-3xl border border-amber-100">
                  <Package className="text-amber-600 mt-1" size={28} />
                  <div>
                    <h4 className="font-bold text-lg text-gray-900">
                      {t("checkoutSuccess.codTitle")}
                    </h4>
                    <p className="text-gray-600 mt-2">
                      {t("checkoutSuccess.codDesc")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-5 p-6 bg-green-50 rounded-3xl border border-green-100">
                  <CheckCircle className="text-green-600 mt-1" size={28} />
                  <div>
                    <h4 className="font-bold text-lg text-gray-900">
                      {isEventOrder
                        ? (t("checkoutSuccess.registrationSuccessful") || "Registration Successful")
                        : (t("checkoutSuccess.paymentSuccessful") || "Payment Successful")}
                    </h4>
                    <p className="text-gray-600 mt-2">
                      {isEventOrder
                        ? (t("checkoutSuccess.registrationReceived") || "Your event registration has been completed successfully.")
                        : (t("checkoutSuccess.paymentReceived") || "Your online payment has been received successfully.")}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-5 p-6 bg-blue-50 rounded-3xl border border-blue-100">
                <Calendar className="text-blue-600 mt-1" size={28} />
                <div>
                  <h4 className="font-bold text-lg text-gray-900">
                    {isEventOrder
                      ? (t("checkoutSuccess.nextStepsTitle") || "Next Steps")
                      : t("checkoutSuccess.deliveryTitle")}
                  </h4>
                  <p className="text-gray-600 mt-2">
                    {isEventOrder
                      ? (t("checkoutSuccess.eventNextSteps") || "You can check your event registration details in My Enrollments.")
                      : t("checkoutSuccess.deliveryDesc")}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row gap-4">
              {isEventOrder ? (
                <Link
                  to="/my-enrollments"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.assign("/my-enrollments");
                  }}
                  className="flex-1 py-5 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition"
                >
                  <Calendar size={22} />
                  {t("checkoutSuccess.viewEnrollments") || "View My Enrollments"}
                </Link>
              ) : (
                <Link
                  to="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.assign("/products");
                  }}
                  className="flex-1 py-5 bg-green-900 hover:bg-green-800 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition"
                >
                  <ShoppingBag size={22} />
                  {t("checkoutSuccess.continueShopping")}
                </Link>
              )}

              <button
                onClick={() => window.location.assign("/")}
                className="flex-1 py-5 border-2 border-gray-200 hover:bg-gray-50 text-gray-800 rounded-2xl font-bold flex items-center justify-center gap-3 transition"
              >
                <Home size={22} />
                {t("checkoutSuccess.backHome")}
                <ArrowRight size={20} />
              </button>
            </div>

            <div className="text-center text-sm text-gray-500 pt-4">
              {t("checkoutSuccess.needHelp")}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
