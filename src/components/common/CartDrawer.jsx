import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useLanguage } from "../../context/LanguageContext";

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const panel = {
  hidden: { x: "100%" },
  visible: { x: 0 },
  exit: { x: "100%" },
};

export default function CartDrawer() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalAmount,
    isCartDrawerOpen,
    closeCartDrawer,
  } = useCart();

  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + (item.quantity || 1), 0),
    [cart]
  );

  const goTo = (url) => {
    closeCartDrawer();
    if (location.pathname === "/checkout-success") {
      window.location.assign(url);
      return;
    }
    navigate(url);
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <motion.div
          className="fixed inset-0 z-[90]"
          initial="hidden"
          animate="visible"
          exit="exit"
          aria-modal="true"
          role="dialog"
        >
          <motion.button
            type="button"
            className="absolute inset-0 bg-black/40"
            variants={backdrop}
            onClick={closeCartDrawer}
            aria-label="Close cart drawer"
          />

          <motion.aside
            className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col"
            variants={panel}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-gray-400 font-bold">
                  {t("cartDrawer.yourCart")}
                </p>
                <h2 className="text-xl font-bold text-gray-900">
                  {itemCount} {t("cartDrawer.items", { count: itemCount })}
                </h2>
              </div>
              <button
                className="p-2 rounded-full hover:bg-gray-100 transition"
                onClick={closeCartDrawer}
                aria-label="Close cart drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                  <ShoppingBag className="w-16 h-16 text-gray-200 mb-4" />
                  <p className="font-semibold text-gray-700">
                    {t("cartDrawer.emptyCart")}
                  </p>
                  <p className="text-sm mt-2">
                    {t("cartDrawer.emptyDescription")}
                  </p>
                  <button
                    onClick={() => goTo("/products")}
                    className="mt-6 px-6 py-3 rounded-full bg-green-900 text-white font-bold hover:bg-green-800 transition"
                  >
                    {t("cartDrawer.browseProducts")}
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.id}-${item.variantId || ""}`}
                    className="flex gap-4 border border-gray-100 rounded-2xl p-4"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                      <img
                        src={item.image || "/image1.png"}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 mb-1">
                        {item.type ? item.type.toUpperCase() : "ITEM"}
                      </p>
                      <p className="font-semibold text-gray-900 truncate">
                        {item.title}
                      </p>
                      {item.variantTitle && (
                        <p className="text-xs text-gray-500 mt-1">
                          {t("cartDrawer.option")}: {item.variantTitle}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                          <button
                            className="px-3 py-1 text-gray-600 hover:text-green-900"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.variantId,
                                Math.max(1, item.quantity - 1)
                              )
                            }
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                          <span className="px-3 text-sm font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            className="px-3 py-1 text-gray-600 hover:text-green-900"
                            onClick={() =>
                              updateQuantity(item.id, item.variantId, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="p-2 text-red-500 hover:text-red-600"
                          onClick={() => removeFromCart(item.id, item.variantId)}
                          aria-label="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {t("cartDrawer.price")}
                      </p>
                      <p className="font-bold text-gray-900">
                        ₹{Number(item.price || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 px-6 py-5 space-y-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>{t("cartDrawer.total")}</span>
                  <span className="text-green-900">
                    ₹{Number(totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => goTo("/cart")}
                    className="flex-1 py-3 rounded-full border border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 transition"
                  >
                    {t("cartDrawer.viewCart")}
                  </button>
                  <button
                    onClick={() => goTo("/checkout")}
                    className="flex-1 py-3 rounded-full bg-green-900 text-white font-semibold hover:bg-green-800 transition"
                  >
                    {t("cartDrawer.checkout")}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}