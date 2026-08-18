import React, { useState, useEffect, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, CheckCircle, ChevronsUpDown, Check, X } from "lucide-react";
import { Combobox, Transition } from "@headlessui/react";
import { useCart } from "../context/CartContext";
import { motion } from "framer-motion";
import api from "../services/api";
import { toast } from "react-hot-toast";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export default function Checkout() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { cart, clearCart, totalAmount } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const [shippingRates, setShippingRates] = useState([]);
  const [selectedRate, setSelectedRate] = useState(null);
  const [loadingRates, setLoadingRates] = useState(false);

  const [states, setStates] = useState([]);
  const [stateSearch, setStateSearch] = useState("");

  const onlineOnlyTypes = ["event", "workshop", "program", "course", "disease"];
  const hasOnlineOnlyItem = cart.some((item) => onlineOnlyTypes.includes(item?.type));

  const [selectedGst, setSelectedGst] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(hasOnlineOnlyItem ? "online" : "cod");

  useEffect(() => {
    if (hasOnlineOnlyItem && paymentMethod === "cod") {
      setPaymentMethod("online");
    }
  }, [hasOnlineOnlyItem, paymentMethod]);

  const { user } = useAuth() || { user: null };

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "+91 ",
    address1: "",
    city: "",
    province: "",
    zip: "",
  });

  const SHIPPING_PER_UNIQUE_ITEM = 100;
  // Shipping should apply to everything except events.
  // Products (variantId present) can use Shopify calculated rates; other non-event items use flat shipping.
  const rateBasedItems = cart.filter((item) => item?.type !== "event" && Boolean(item?.variantId));
  const flatShippingItems = cart.filter((item) => item?.type !== "event" && !item?.variantId);
  const rateBasedQuantity = rateBasedItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );
  const flatShippingQuantity = flatShippingItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );
  const shippingQuantity = rateBasedQuantity + flatShippingQuantity;

  useEffect(() => {
    if (!user) return;
    setFormData({
      firstName: user.firstName || user.first_name || "",
      lastName: user.lastName || user.last_name || "",
      email: user.email || "",
      phone: user.phone
        ? user.phone.startsWith("+91")
          ? user.phone
          : "+91 " + user.phone.replace(/\D/g, "").slice(0, 10)
        : "+91 ",
      address1: user.address1 || user.defaultAddress?.address1 || "",
      city: user.city || user.defaultAddress?.city || "",
      province: user.province || user.defaultAddress?.province || "",
      zip: user.zip || user.defaultAddress?.zip || "",
    });
  }, [user]);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await api.get("/site/gst/states");
        if (res.data.success) setStates(res.data.data);
      } catch (err) {
        console.error("Failed to load states");
      }
    };
    fetchStates();
  }, []);

  useEffect(() => {
    const fetchRates = async () => {
      if (!formData.province || !formData.zip || !formData.city || rateBasedItems.length === 0) {
        setShippingRates([]);
        setSelectedRate(null);
        return;
      }
      setLoadingRates(true);
      try {
        const payload = {
          items: rateBasedItems.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          shippingAddress: {
            firstName: formData.firstName || "Guest",
            lastName: formData.lastName || "Customer",
            address1: formData.address1,
            city: formData.city,
            province: formData.province,
            zip: formData.zip,
          },
          customerEmail: formData.email,
        };
        const res = await api.post("/site/shopify/shipping-rates", payload);
        if (res.data.success) {
          const rates = res.data.shippingRates || [];
          setShippingRates(rates);
          if (rates.length > 0) setSelectedRate(rates[0]);
        }
      } catch (err) {
        console.error("Shipping rates error:", err);
        toast.error("Could not load shipping rates.");
      } finally {
        setLoadingRates(false);
      }
    };
    fetchRates();
  }, [formData.province, formData.city, formData.zip, rateBasedQuantity, rateBasedItems.length]);

  const gstPercentage = selectedGst?.isActive ? selectedGst.gstPercentage : 0;
  const gstAmount = Math.round((totalAmount * gstPercentage) / 100);
  const baseShipping = selectedRate ? parseFloat(selectedRate.price?.amount || 0) : 0;
  
  // If Shopify returned a valid rate, it's ALREADY the total shipping for all items.
  // We only multiply by quantity if we are forced to fallback to our manual fallback rate.
  const rateBasedShippingCost = baseShipping > 0 
      ? baseShipping 
      : (rateBasedQuantity > 0 ? rateBasedQuantity * SHIPPING_PER_UNIQUE_ITEM : 0);
      
  const flatShippingCost = flatShippingQuantity * SHIPPING_PER_UNIQUE_ITEM;
  const shippingCost = rateBasedShippingCost + flatShippingCost;
  const grandTotal = totalAmount + gstAmount + shippingCost;

  const handleInputChange = (e) => {
    let { name, value } = e.target;
    if (name === "phone") {
      let digits = value.replace(/\D/g, "");
      if (digits.startsWith("91")) digits = digits.slice(2);
      digits = digits.slice(0, 10);
      value = "+91 " + (digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits);
    }
    setFormData({ ...formData, [name]: value });
    setServerErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      delete next[`customer.${name}`];
      delete next[`shipping_address.${name}`];
      return next;
    });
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
      const res = await api.post("/site/shopify/cashfree/order", payload);
      if (!res.data?.success) {
        toast.error("Failed to initiate payment");
        setIsProcessing(false);
        return;
      }
      const { paymentSessionId, cashfreeOrderId, draftOrderId } = res.data;
      if (!paymentSessionId) {
        toast.error(res.data?.message || "Payment session id is missing.");
        setIsProcessing(false);
        return;
      }
      const CashfreeInit = await loadCashfree();
      if (!CashfreeInit) {
        toast.error("Failed to load Cashfree");
        setIsProcessing(false);
        return;
      }
      const cashfree = CashfreeInit({
        mode: "production",
      });
      let checkoutOptions = {
        paymentSessionId: paymentSessionId,
        redirectTarget: "_modal",
      };
      cashfree.checkout(checkoutOptions).then(async (result) => {
        if (result.error) {
          toast.error(result.error.message || "Payment Failed");
          setIsProcessing(false);
        }
        if (result.redirect) {
          setIsProcessing(false);
        }
        if (result.paymentDetails) {
          try {
            const verifyRes = await api.post("/site/shopify/cashfree/verify", {
              order_id: cashfreeOrderId,
              draftOrderId,
            });
            if (verifyRes.data?.success) {
              toast.success("Payment successful!");
              clearCart();
              try {
                localStorage.setItem(
                  "last_checkout_success",
                  JSON.stringify({
                    ...verifyRes.data,
                    success: true,
                    total_amount: grandTotal,
                    paymentMethod: "online",
                  })
                );
              } catch {}
              navigate("/checkout-success", {
                state: {
                  order: {
                    ...verifyRes.data,
                    success: true,
                    total_amount: grandTotal,
                    paymentMethod: "online",
                  },
                },
              });
            } else {
              toast.error("Verification failed");
              setIsProcessing(false);
            }
          } catch (err) {
            toast.error("Payment verification failed");
            setIsProcessing(false);
          }
        }
      });
    } catch (error) {
      toast.error("Failed to start online payment");
      setIsProcessing(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!selectedRate && rateBasedQuantity > 0) {
      toast.error("Please select a shipping method");
      return;
    }
    const isOnlineFlow = paymentMethod === "online";
    setIsProcessing(true);
    setServerErrors({});
    try {
      const payload = {
        items: cart,
        total_amount: grandTotal,
        customerInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone.trim(),
        },
        shippingAddress: {
          address1: formData.address1,
          city: formData.city,
          province: formData.province,
          zip: formData.zip,
          country_code: "IN",
        },
        shipping_lines: [
          ...(shippingQuantity > 0 && shippingCost > 0
            ? [
                {
                  title: `Shipping (${shippingQuantity} item${shippingQuantity > 1 ? "s" : ""})`,
                  price: shippingCost.toFixed(2),
                  code: selectedRate?.handle || "custom-shipping",
                  source: "custom",
                },
              ]
            : []),
        ],
        gst: selectedGst?.isActive
          ? {
              state: selectedGst.state,
              percentage: gstPercentage,
              amount: gstAmount,
            }
          : null,
      };
      if (paymentMethod === "online") {
        await handleOnlinePayment(payload);
        return;
      }
      const res = await api.post("/site/shopify/orders", payload);
      if (res.data.success) {
        toast.success("Order placed successfully!");
        clearCart();
        try {
          localStorage.setItem(
            "last_checkout_success",
            JSON.stringify({
              ...res.data,
              success: res.data?.success ?? true,
              total_amount: grandTotal,
              paymentMethod: "cod",
            })
          );
        } catch {}
        navigate("/checkout-success", {
          state: {
            order: {
              ...res.data,
              success: res.data?.success ?? true,
              total_amount: grandTotal,
              paymentMethod: "cod",
            },
          },
        });
      }
    } catch (error) {
      console.error("Checkout Error:", error);
      if (error.response?.data?.errors) {
        setServerErrors(error.response.data.errors);
        toast.error("Please fix the errors shown");
      } else {
        toast.error(error.response?.data?.message || "Failed to place order");
      }
    } finally {
      if (!isOnlineFlow) setIsProcessing(false);
    }
  };

  /* ─── Reusable input class helper ─── */
  const inputCls = (hasError) =>
    `w-full px-3 py-3 sm:px-4 sm:py-3.5 bg-gray-50 rounded-2xl border font-bold text-gray-700 text-sm sm:text-base focus:ring-2 focus:ring-green-900/20 focus:outline-none transition ${
      hasError ? "border-red-500" : "border-transparent"
    }`;

  const labelCls =
    "block text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-1";

  return (
    <div className="min-h-screen pt-16 sm:pt-20 pb-10 sm:pb-14 px-3 sm:px-6 bg-gradient-to-b from-green-50/60 via-white to-gray-50">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ── */}
        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3 mb-5 sm:mb-6">
          <button
            onClick={() => navigate("/cart")}
            className="flex items-center gap-2 text-green-900 hover:text-green-700 font-medium text-sm sm:text-base w-fit"
          >
            <ArrowLeft size={18} />
            Back to Cart
          </button>
          <div className="xs:text-right">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-gray-400 font-bold">
              Secure Checkout
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-green-900 tracking-tight">
              Checkout
            </h1>
          </div>
        </div>

        {/* ── Step Indicator ── */}
        <div className="flex items-center gap-1.5 sm:gap-3 mb-6 sm:mb-8 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { label: "Cart", active: false },
            { label: "Details", active: true },
            { label: "Payment", active: false },
            { label: "Done", active: false },
          ].map((step) => (
            <div
              key={step.label}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0 ${
                step.active
                  ? "bg-green-900 text-white border-green-900"
                  : "bg-white text-gray-500 border-gray-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full flex-shrink-0 ${
                  step.active ? "bg-white" : "bg-gray-300"
                }`}
              />
              {step.label}
            </div>
          ))}
        </div>

        <form onSubmit={handleCheckout} className="space-y-4 sm:space-y-6 lg:space-y-8">

          {/* ── Customer Information ── */}
          <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-sm p-5 sm:p-7 lg:p-8 border border-gray-100">
            <h2 className="text-base sm:text-lg lg:text-xl font-black mb-4 sm:mb-6 text-gray-900">
              Customer Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
              {/* First Name */}
              <div>
                <label className={labelCls}>{t("cart.form.first_name")}</label>
                <input
                  required
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={inputCls(
                    serverErrors.firstName || serverErrors["customer.first_name"]
                  )}
                />
                {(serverErrors.firstName || serverErrors["customer.first_name"]) && (
                  <p className="text-red-500 text-xs mt-1 ml-1">
                    {serverErrors.firstName || serverErrors["customer.first_name"]}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className={labelCls}>{t("cart.form.last_name")}</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={inputCls(
                    serverErrors.lastName || serverErrors["customer.last_name"]
                  )}
                />
              </div>

              {/* Email */}
              <div className="sm:col-span-1">
                <label className={labelCls}>{t("cart.form.email")}</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={inputCls(
                    serverErrors.email || serverErrors["customer.email"]
                  )}
                />
              </div>

              {/* Phone */}
              <div className="sm:col-span-1">
                <label className={labelCls}>{t("cart.form.phone")}</label>
                <input
                  required
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={inputCls(
                    serverErrors.phone || serverErrors["customer.phone"]
                  )}
                />
              </div>
            </div>
          </div>

          {/* ── Shipping Address ── */}
          <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-sm p-5 sm:p-7 lg:p-8 border border-gray-100">
            <h2 className="text-base sm:text-lg lg:text-xl font-black mb-4 sm:mb-6 text-gray-900">
              Shipping Address
            </h2>

            <div className="space-y-4 sm:space-y-5 lg:space-y-6">
              {/* Address Line 1 */}
              <div>
                <label className={labelCls}>{t("cart.form.address")}</label>
                <input
                  required
                  type="text"
                  name="address1"
                  placeholder="House No, Street, Area"
                  value={formData.address1}
                  onChange={handleInputChange}
                  className={inputCls(
                    serverErrors.address1 || serverErrors["shipping_address.address1"]
                  )}
                />
              </div>

              {/* City / State / ZIP — stacks to 1-col on mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">

                {/* City */}
                <div>
                  <label className={labelCls}>{t("cart.form.city")}</label>
                  <input
                    required
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={inputCls(
                      serverErrors.city || serverErrors["shipping_address.city"]
                    )}
                  />
                </div>

                {/* State Combobox */}
                <div>
                  <label className={labelCls}>{t("cart.form.province")} *</label>
                  <Combobox
                    value={formData.province}
                    onChange={(value) => {
                      const gstState = states.find((s) => s.state === value);
                      setFormData({ ...formData, province: value });
                      setSelectedGst(gstState || null);
                    }}
                  >
                    <div className="relative mt-0">
                      <div className="relative w-full rounded-2xl bg-gray-50 border border-transparent focus-within:border-green-600/30 focus-within:ring-2 focus-within:ring-green-900/10">
                        <Combobox.Input
                          className="w-full border-none py-3 sm:py-3.5 pl-3 sm:pl-4 pr-9 text-sm sm:text-base font-medium bg-transparent outline-none"
                          displayValue={(state) => state || ""}
                          onChange={(e) => setStateSearch(e.target.value)}
                          placeholder="Select state..."
                        />
                        <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-3 sm:pr-4">
                          <ChevronsUpDown className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
                        </Combobox.Button>
                      </div>

                      <Transition
                        as={Fragment}
                        leave="transition ease-in duration-100"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                        afterLeave={() => setStateSearch("")}
                      >
                        <Combobox.Options className="absolute z-50 mt-1 max-h-52 sm:max-h-60 w-full overflow-auto rounded-2xl bg-white py-2 shadow-2xl ring-1 ring-black/5 text-sm sm:text-base">
                          {states
                            .filter((s) =>
                              s.state.toLowerCase().includes(stateSearch.toLowerCase())
                            )
                            .map((s) => (
                              <Combobox.Option
                                key={s.state}
                                value={s.state}
                                className={({ active }) =>
                                  `relative cursor-pointer select-none py-2.5 sm:py-3 pl-9 sm:pl-10 pr-4 ${
                                    active ? "bg-green-50 text-green-900" : "text-gray-900"
                                  }`
                                }
                              >
                                {({ selected }) => (
                                  <>
                                    <span
                                      className={`block truncate text-sm sm:text-base ${
                                        selected ? "font-semibold" : ""
                                      }`}
                                    >
                                      {s.state}
                                      {s.isActive && (
                                        <span className="ml-2 text-xs text-green-600">
                                          GST {s.gstPercentage}%
                                        </span>
                                      )}
                                    </span>
                                    {selected && (
                                      <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 sm:pl-3 text-green-600">
                                        <Check className="h-4 w-4 sm:h-5 sm:w-5" />
                                      </span>
                                    )}
                                  </>
                                )}
                              </Combobox.Option>
                            ))}
                        </Combobox.Options>
                      </Transition>
                    </div>
                  </Combobox>
                </div>

                {/* ZIP */}
                <div className="sm:col-span-1">
                  <label className={labelCls}>{t("cart.form.zip")}</label>
                  <input
                    required
                    type="text"
                    name="zip"
                    value={formData.zip}
                    onChange={handleInputChange}
                    className={inputCls(
                      serverErrors.zip || serverErrors["shipping_address.zip"]
                    )}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Shipping Method ── */}
          <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-sm p-5 sm:p-7 lg:p-8 border border-gray-100">
            <h2 className="text-base sm:text-lg lg:text-xl font-black mb-4 sm:mb-6 text-gray-900">
              Shipping Method
            </h2>

            {rateBasedQuantity === 0 ? (
              <div className="space-y-3 sm:space-y-4">
                {shippingQuantity > 0 ? (
                  <label className="flex justify-between items-center p-4 sm:p-5 lg:p-6 border rounded-2xl cursor-pointer transition-all border-green-700 bg-green-50">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <input
                        type="radio"
                        checked
                        readOnly
                        className="w-4 h-4 sm:w-5 sm:h-5 accent-green-900 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm sm:text-base lg:text-lg truncate">
                          Standard Shipping
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Flat Rate
                        </div>
                      </div>
                    </div>
                    <div className="text-base sm:text-lg lg:text-xl font-bold text-green-900 flex-shrink-0 ml-2">
                       ₹{(flatShippingQuantity * SHIPPING_PER_UNIQUE_ITEM).toLocaleString("en-IN")}
                    </div>
                  </label>
                ) : (
                  <p className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                    No shipping required for items in your cart.
                  </p>
                )}
              </div>

            ) : loadingRates ? (
              <div className="flex flex-col items-center py-10 sm:py-12">
                <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 animate-spin text-green-900 mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-gray-500">Loading shipping options...</p>
              </div>
            ) : shippingRates.length > 0 ? (
              <div className="space-y-3 sm:space-y-4">
                {shippingRates.map((rate) => (
                  <label
                    key={rate.handle}
                    className={`flex justify-between items-center p-4 sm:p-5 lg:p-6 border rounded-2xl cursor-pointer transition-all ${
                      selectedRate?.handle === rate.handle
                        ? "border-green-700 bg-green-50"
                        : "border-gray-200 hover:border-green-500"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <input
                        type="radio"
                        name="shippingRate"
                        checked={selectedRate?.handle === rate.handle}
                        onChange={() => setSelectedRate(rate)}
                        className="w-4 h-4 sm:w-5 sm:h-5 accent-green-900 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm sm:text-base lg:text-lg truncate">
                          {rate.title}
                        </div>
                        {rate?.estimatedDelivery?.dateRange?.start && (
                          <div className="text-xs sm:text-sm text-gray-600">
                            Est. Delivery: {rate.estimatedDelivery.dateRange.start}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-base sm:text-lg lg:text-xl font-bold text-green-900 flex-shrink-0 ml-2">
                      ₹{parseFloat(rate.price?.amount || 0).toLocaleString("en-IN")}
                    </div>
                  </label>
                ))}
              </div>
            ) : rateBasedQuantity > 0 && formData.zip && formData.province ? (
              <div className="space-y-3 sm:space-y-4">
                  <label
                    className="flex justify-between items-center p-4 sm:p-5 lg:p-6 border rounded-2xl cursor-pointer transition-all border-green-700 bg-green-50"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <input
                        type="radio"
                        checked
                        readOnly
                        className="w-4 h-4 sm:w-5 sm:h-5 accent-green-900 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm sm:text-base lg:text-lg truncate">
                          Standard Shipping
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Based on item weight / volume
                        </div>
                      </div>
                    </div>
                    <div className="text-base sm:text-lg lg:text-xl font-bold text-green-900 flex-shrink-0 ml-2">
                      ₹{(rateBasedQuantity * SHIPPING_PER_UNIQUE_ITEM).toLocaleString("en-IN")}
                    </div>
                  </label>
              </div>
            ) : (
              <p className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                Please enter your shipping address to view options.
              </p>
            )}
          </div>

          {/* ── Payment Method ── */}
          <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-sm p-5 sm:p-7 lg:p-8 border border-gray-100">
            <h2 className="text-base sm:text-lg lg:text-xl font-black mb-4 sm:mb-6 text-gray-900">
              Payment Method
            </h2>
            <div className="space-y-3 sm:space-y-4">
              {hasOnlineOnlyItem ? (
                <div className="p-4 sm:p-5 border-2 border-dashed border-green-100 rounded-2xl bg-green-50/30">
                  <p className="text-sm sm:text-base text-green-800 font-semibold mb-1">
                    Online Payment Only
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Your cart contains a course, program, or event which requires immediate online payment.
                  </p>
                </div>
              ) : (
                <label className="flex items-center gap-3 sm:gap-4 p-4 sm:p-5 border rounded-2xl cursor-pointer hover:border-green-500 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="w-4 h-4 sm:w-5 sm:h-5 accent-green-900 flex-shrink-0"
                  />
                  <span className="font-medium text-sm sm:text-base lg:text-lg text-gray-900">
                    Cash on Delivery (COD)
                  </span>
                </label>
              )}

              <label className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 border rounded-2xl cursor-pointer hover:border-green-500 transition-colors ${paymentMethod === "online" ? "border-green-700 bg-green-50" : ""}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="w-4 h-4 sm:w-5 sm:h-5 accent-green-900 flex-shrink-0"
                />
                <span className="font-medium text-sm sm:text-base lg:text-lg text-gray-900">
                  Online Payment
                </span>
              </label>
            </div>
          </div>
            
          {/* ── Order Summary ── */}
          {/* On mobile: normal flow. On lg+: sticky */}
          <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-lg p-5 sm:p-7 lg:p-8 border border-gray-100 lg:sticky lg:top-6">
            <h2 className="text-base sm:text-lg lg:text-xl font-black mb-4 sm:mb-6">
              Order Summary
            </h2>

            <div className="space-y-3 sm:space-y-4 text-sm sm:text-base">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>

              {gstPercentage > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">GST ({gstPercentage}%)</span>
                  <span className="font-bold text-green-900">
                    ₹{gstAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold text-gray-900">
                  ₹{shippingCost.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-lg sm:text-xl lg:text-2xl font-black pt-4 sm:pt-5 lg:pt-6 border-t">
                <span>Total</span>
                <span className="text-green-900">₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-4 sm:mt-5 lg:mt-6 rounded-2xl bg-green-50 border border-green-100 p-3 sm:p-4 text-xs sm:text-sm text-green-900">
              Your order is secured with encrypted payment. We only store essential details.
            </div>

            <button
              type="submit"
              disabled={isProcessing || (!selectedRate && rateBasedQuantity > 0) || loadingRates}
              className="w-full mt-4 sm:mt-5 lg:mt-6 py-4 sm:py-5 bg-green-900 hover:bg-green-800 active:bg-green-950 text-white rounded-2xl font-bold text-base sm:text-lg transition disabled:opacity-60 flex items-center justify-center gap-2 sm:gap-3"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle size={20} className="sm:w-6 sm:h-6" />
                  Place Order • ₹{grandTotal.toLocaleString("en-IN")}
                </>
              )}
            </button>

            {paymentMethod === "cod" && (
              <p className="text-center text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4">
                Cash on Delivery available for orders up to ₹{grandTotal.toLocaleString("en-IN")}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
} 
