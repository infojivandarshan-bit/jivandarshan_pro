import React, { useState, useEffect, Fragment } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Trash2, ArrowLeft, ShoppingBag, X, Loader2, CheckCircle, ChevronsUpDown, Check } from "lucide-react";
import { Combobox, Transition } from "@headlessui/react";
import { useCart } from "../context/CartContext";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { toast } from "react-hot-toast";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { cart, removeFromCart, updateQuantity, clearCart, totalAmount } = useCart();
  console.log(cart)

  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const [shippingRates, setShippingRates] = useState([]);
  const [selectedRate, setSelectedRate] = useState(null);
  const [loadingRates, setLoadingRates] = useState(false);

  const [states, setStates] = useState([]);
  const [stateSearch, setStateSearch] = useState("");

  const [selectedGst, setSelectedGst] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const { user, loading: userLoading } = useAuth() || { user: null, loading: false };
  console.log("Auth status:", { userLoading, user: user ? "exists" : "null/undefined" });



  // Form State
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

  // Constant for fallback shipping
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

  const getItemType = (item) => {
    if (item.type === "event") return "Event";
    if (item.type === "workshop") return "Workshop";
    if (item.type === "product") return "Product";
    return "Item";
  };

  const formatPhoneNumber = (value) => {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("91")) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 10);
    let formatted = "+91 ";
    if (digits.length > 5) {
      formatted += `${digits.slice(0, 5)} ${digits.slice(5)}`;
    } else {
      formatted += digits;
    }
    return formatted;
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;

    if (name === "phone") {
      if (!value.startsWith("+91")) {
        value = "+91 " + value.replace(/\D/g, "").slice(0, 10);
      }
      value = formatPhoneNumber(value);
    }

    setFormData({ ...formData, [name]: value });

    // Clear server error on change
    if (serverErrors[name] || serverErrors[`customer.${name}`] || serverErrors[`shipping_address.${name}`]) {
      setServerErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next[`customer.${name}`];
        delete next[`shipping_address.${name}`];
        return next;
      });
    }
  };

  // Fetch shipping rates
  useEffect(() => {
    const fetchRates = async () => {
      if (
        !showCheckout ||
        !formData.province ||
        !formData.zip ||
        !formData.city ||
        rateBasedItems.length === 0
      ) {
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
          if (rates.length > 0) {
            setSelectedRate(rates[0]);
          } else {
            setSelectedRate(null);
          }
        } else {
          toast.error("Failed to load shipping options");
        }
      } catch (err) {
        console.error("Shipping rates fetch error:", err);
        toast.error("Could not load shipping rates. Please check address.");
      } finally {
        setLoadingRates(false);
      }
    };

    fetchRates();
  }, [showCheckout, formData.province, formData.city, formData.zip, formData.firstName, formData.lastName, formData.address1, rateBasedQuantity, rateBasedItems.length]);

  useEffect(() => {
    if (!user || !showCheckout) return;

    setFormData((prev) => ({
      ...prev,
      firstName: user.firstName || user.first_name || "",
      lastName:  user.lastName  || user.last_name  || "",
      email:     user.email     || "",
      phone:     user.phone
        ? user.phone.startsWith("+91") 
          ? formatPhoneNumber(user.phone)
          : "+91 " + user.phone.replace(/\D/g, "").slice(0,10)
        : "+91 ",
      address1:  user.address1   || user.defaultAddress?.address1   || "",
      city:      user.city       || user.defaultAddress?.city       || "",
      province:  user.province   || user.defaultAddress?.province   || "",
      zip:       user.zip        || user.defaultAddress?.zip        || "",
    }));

    if (user.province && states.length > 0) {
      const matchingState = states.find(s => s.state === user.province);
      if (matchingState) setSelectedGst(matchingState);
    }

  }, [user, showCheckout, states]);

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
const totalWithGst = grandTotal;

const bookItems = cart.filter(item => item.type === "product" && item.title.toLowerCase().includes("book"));
const totalBookQuantity = bookItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
const bookShippingCost =
  totalBookQuantity * (baseShipping > 0 ? baseShipping : SHIPPING_PER_UNIQUE_ITEM);


const gstPayload =
  selectedGst?.isActive && gstPercentage > 0
    ? {
        state: selectedGst.state,
        percentage: gstPercentage,
        amount: gstAmount,
      }
    : null;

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
        toast.error("Failed to initiate online payment");
        setIsProcessing(false);
        return;
      }

      const { paymentSessionId, cashfreeOrderId, draftOrderId } = res.data;
      const CashfreeInit = await loadCashfree();

      if (!CashfreeInit) {
        toast.error("Cashfree SDK failed to load. Check your network.");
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
              toast.success("Payment successful! Order created.");
              clearCart();
              try {
                localStorage.setItem(
                  "last_checkout_success",
                  JSON.stringify({
                    ...verifyRes.data,
                    success: true,
                    total_amount: grandTotal,
                    paymentMethod: "online",
                  }),
                );
              } catch {}
              navigate("/checkout-success", {
                state: {
                  order: {
                    ...verifyRes.data,
                    success: true,
                  },
                },
              });
            } else {
              toast.error("Payment verified but order creation failed.");
              setIsProcessing(false);
            }
          } catch (err) {
            console.error("Cashfree verify error:", err);
            toast.error(err.response?.data?.message || "Payment verification failed.");
            setIsProcessing(false);
          }
        }
      });
    } catch (error) {
      console.error("Online payment init error:", error);
      toast.error(error.response?.data?.message || "Failed to start online payment.");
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
      toast.error("Please select a shipping method or wait for rates");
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
                  title: `Shipping (${shippingQuantity} item${shippingQuantity > 1 ? 's' : ''})`,
                  price: shippingCost.toFixed(2),
                  code: selectedRate?.handle || "custom-multiplied-shipping",
                  source: "custom",
                },
              ]
            : []),
        ],
        gst: gstPayload,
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
            }),
          );
        } catch {}
        navigate("/checkout-success", {
          state: {
            order: {
              ...res.data,
              success: res.data?.success ?? true,
            },
          },
        });
      }
    } catch (error) {
      console.error("Checkout Error:", error);
      if (error.response?.data?.errors) {
        setServerErrors(error.response.data.errors);
        toast.error("Please correct the highlighted errors.");
      } else {
        toast.error(error.response?.data?.message || "Failed to place order. Please try again.");
      }
    } finally {
      if (!isOnlineFlow) {
        setIsProcessing(false);
      }
    }
  };

  // Load Indian states
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await api.get("/site/gst/states");
        if (res.data.success) {
          setStates(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load states");
      }
    };

    fetchStates();
  }, []);

  return (
    <section className="min-h-screen bg-gray-50 pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:justify-between mb-10">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-green-900 font-medium hover:text-green-700 transition self-start sm:self-auto"
          >
            <ArrowLeft size={20} />
            <span>{t("cart.back")}</span>
          </button>
          <h1 className="text-xl sm:text-3xl font-bold text-green-900 text-center uppercase tracking-tight">
            {t("cart.title")}
          </h1>
          <div className="hidden sm:block w-20" />
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-10 lg:py-16 bg-white rounded-3xl shadow-sm border border-gray-100">
            <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 mb-8">{t("cart.empty_cart")}</p>
            <Link
              to="/products"
              className="inline-block bg-green-900 text-white px-8 py-3 rounded-full font-bold hover:bg-green-800 transition shadow-lg"
            >
              {t("cart.start_shopping")}
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Cart Items */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="divide-y divide-gray-100">
                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.variantId || ""}`}
                    className="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6"
                  >
                    <div className="w-32 h-32 bg-gray-100 rounded-2xl overflow-hidden shrink-0">
                      <img
                        src={item.image || "/image1.png"}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                      <span className="inline-block px-3 py-2 rounded-lg text-md font-semibold bg-green-100 text-green-800 mb-2">
                        {getItemType(item)}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{item.title}</h3>
                      {item.variantTitle && (
                        <p className="text-sm text-gray-500 mb-2">Option: {item.variantTitle}</p>
                      )}
                      <p className="text-green-900 font-bold text-lg">
                        ₹{Number(item.price).toLocaleString()}
                        {item.type === "event" || item.type === "workshop" ? " / person" : ""}
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-4">
                      <div className="flex items-center border border-gray-200 rounded-full bg-gray-50">
                        <button
                          onClick={() => updateQuantity(item.id, item.variantId, item.quantity - 1)}
                          className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-green-900 transition"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.variantId, item.quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-green-900 transition"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id, item.variantId)}
                        className="text-red-500 hover:text-red-600 transition flex items-center gap-1 text-sm font-medium"
                      >
                        <Trash2 size={16} />
                        <span>{t("cart.remove")}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center text-xl">
                  <span className="text-gray-700 font-medium">{t("cart.subtotal")}</span>
                  <span className="font-bold">₹{totalAmount.toLocaleString()}</span>
                </div>

                  <div className="flex justify-between items-start gap-4 mt-4">
                    <div className="flex w-40 justify-between">
                  <span className="text-gray-900 font-medium">{t("cart.shipping")}</span>
                  <p className="text-sm text-gray-500 mt-1">
                    {rateBasedQuantity > 0 && baseShipping > 0
                      ? `Calculated standard rate applied`
                      : rateBasedQuantity > 0
                      ? `₹${SHIPPING_PER_UNIQUE_ITEM} × ${rateBasedQuantity} item${rateBasedQuantity !== 1 ? "s" : ""}`
                      : flatShippingQuantity > 0
                        ? `₹${SHIPPING_PER_UNIQUE_ITEM} × ${flatShippingQuantity} item${flatShippingQuantity !== 1 ? "s" : ""}`
                      : ""}
                   </p>
                   </div>
                  <span className="font-bold">₹{shippingCost.toLocaleString()}</span>
                </div>

                 <div className="flex justify-between items-center text-2xl pt-4 border-t font-bold">
                   <span className="text-gray-900">{t("cart.total_amount")}</span>
                   <span className="text-green-900">₹{totalWithGst.toLocaleString()}</span>
                </div>


              </div>
               <div className="flex flex-col sm:flex-row gap-4">
                 <button
                  onClick={clearCart}
                  className="flex-1 py-4 border border-gray-200 text-gray-600 rounded-full font-bold hover:bg-gray-50 transition"
                >
                  {t("cart.clear_cart") || "Clear Cart"}
                </button>
                <button
                 onClick={() => navigate("/checkout")}
                  className="flex-1 py-4 bg-green-900 text-white rounded-full font-bold hover:bg-green-800 transition shadow-xl"
                >
                  {t("cart.proceed_checkout")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .custom-scrollbar::-webkit-scrollbar { width: 5px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #888; border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
        `,
      }} />
    </section>
  );
}


