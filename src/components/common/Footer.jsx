import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaYoutube,
  FaInstagram,
  FaWhatsapp,
  FaFacebook,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
const API_URL = import.meta.env.VITE_API_URL;

const Footer = () => {
  const location = useLocation();
  const isCheckoutSuccess = location.pathname === "/checkout-success";
  const handleLinkClick = (e, path) => {
    if (isCheckoutSuccess && path?.startsWith("/")) {
      e.preventDefault();
      window.location.assign(path);
    }
  };
  // Removed useNavigate since it's not used anywhere in the component
  const { t } = useLanguage();
  const [openSection, setOpenSection] = useState(null);

  // Newsletter states
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage({ text: "Please enter your email", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await fetch(
        `${API_URL}/api/v1/site/newsletter/subscribe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          text: data.message || "Thank you for subscribing!",
          type: "success",
        });
        setEmail("");
      } else {
        setMessage({
          text: data.message || "Something went wrong.",
          type: "error",
        });
      }
    } catch (error) {
      setMessage({
        text: "Network error. Please try again later.",
        type: "error",
      });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ text: "", type: "" }), 5000);
    }
  };

  const menuSections = [
    {
      title: t("footer.explore"),
      links: [
        { name: t("nav.about"), path: "/about" },
        { name: t("nav.recipes"), path: "/recipes" },
        { name: t("nav.workshops"), path: "/workshops" },
        { name: t("nav.products"), path: "/products" },
        { name: t("nav.volunteer"), path: "/volunteer" },
        {name: t("nav.diseases_title"),path: "/diseases" },
         { name: t("nav.gallery"), path: "/gallery" },
      ],
    },
    {
      title: t("footer.resources"),
      links: [
        { name: t("nav.blog"), path: "/blog" },
        { name: t("common.faq"), path: "/faq" },
        { name: t("nav.contact"), path: "/contact" },
        {name: t("common.whatsApp_community_group"), path: "https://chat.whatsapp.com/HAu9YpFS66U7MP4gtxtfxg"}
        // { name: t("common.registration"), path: "/register" },
      ],
    },
  ];

  return (
    <footer className="relative bg-white pt-16 border border-t-2 border-green-900/50">
      <div className="container mx-auto px-4 lg:px-6 mb-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Brand & Social Links */}
          <div className="animate-fadeIn">
            <div className="flex items-center gap-2 mb-4 lg:mb-6">
              <Link to="/" onClick={(e) => handleLinkClick(e, "/")}>
                <div className="w-16.25 h-16.25 md:w-22.5 md:h-22.5 flex items-center justify-center transition-transform duration-300 hover:scale-105">
                  <img
                    src="/NDS.png"
                    alt="Lavender Nature Logo"
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                </div>
              </Link>
              <h2 className="text-3xl font-black text-green-900 tracking-tighter uppercase">
                Jivan <span className="text-gray-900">Darshan</span>
              </h2>
            </div>
            <p className="text-gray-600 mb-6 text-lg font-medium leading-relaxed max-w-sm">
              {t("footer.tagline")}
            </p>
            <div className="flex space-x-6">
              {[
                { Icon: FaYoutube, link: "https://www.youtube.com/@JivanDarshan-NDS" },
                { Icon: FaInstagram, link: "https://www.instagram.com/jivandarshan_nds/" },
                { Icon: FaFacebook, link: "https://www.facebook.com/profile.php?id=61586547134907" },
                { Icon: FaWhatsapp, link: "https://chat.whatsapp.com/HAu9YpFS66U7MP4gtxtfxg" }, 
              ].map(({ Icon, link }, i) => (
                <a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-green-50 text-green-900 rounded-lg hover:bg-green-900 hover:text-white transition-all duration-300 shadow-sm"
                >
                  <Icon size={22} />
                </a>
              ))}
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:grid grid-cols-2 gap-2">
            {menuSections.map((section, index) => (
              <div key={index}>
                <h3 className="text-[10px] font-black mb-6 text-gray-400 uppercase tracking-widest">
                  {section.title}
                </h3>
                <ul className="space-y-4">
                  {section.links.map((link, idx) => (
                    <li key={idx}>
                      <Link
                        to={link.path}
                        onClick={(e) => handleLinkClick(e, link.path)}
                        className="text-gray-900 hover:text-green-900 font-bold transition-colors text-base"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile Accordion Menu */}
          <div className="md:hidden space-y-4">
            {menuSections.map((section, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => toggleSection(section.title)}
                  className="w-full flex justify-between items-center p-5 text-gray-900 text-sm font-black uppercase tracking-widest"
                >
                  {section.title}
                  {openSection === section.title ? (
                    <FaChevronUp size={14} />
                  ) : (
                    <FaChevronDown size={14} />
                  )}
                </button>
                <AnimatePresence>
                  {openSection === section.title && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-5 space-y-3 text-gray-600 border-t border-gray-100 pt-4"
                    >
                      {section.links.map((link, idx) => (
                        <li key={idx}>
                          <Link
                            to={link.path}
                            onClick={(e) => handleLinkClick(e, link.path)}
                            className="block text-base font-bold"
                          >
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Newsletter */}
          <div className="bg-green-900/5 p-8 rounded-lg border border-green-900/5">
            <h3 className="text-xl font-black mb-2 text-green-900 tracking-tighter uppercase">
              {t("footer.newsletter")}
            </h3>
            <p className="text-gray-600 mb-6 font-medium text-sm">
              {t("footer.stay_updated")}
            </p>

            {message.text && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-6 p-4 rounded-lg text-center text-xs font-black uppercase tracking-widest ${message.type === "success"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
                  }`}
              >
                {message.text}
              </motion.div>
            )}

            <form className="space-y-4" onSubmit={handleSubscribe}>
              <div className="relative">
                <input
                  type="email"
                  placeholder={t("footer.email_placeholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full border-2 border-transparent bg-white rounded-lg px-6 py-4 focus:border-green-900 outline-none transition-all font-bold shadow-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-green-900 text-white font-black uppercase tracking-widest py-4 rounded-lg hover:bg-green-800 transition shadow-xl shadow-green-900/20 flex items-center justify-center gap-3 ${loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
              >
                {loading ? (
                  <>
                    <RefreshCcw className="animate-spin" size={18} />
                    {t("footer.subscribing")}
                  </>
                ) : (
                  t("footer.join")
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Decorative Image Separator */}
      <div className="w-full flex justify-center bg-white overflow-hidden">
        <img
          src="/footer/footers1.png"
          alt="Footer Decorative"
          className="w-full max-w-480 h-auto object-contain"
        />
      </div>

      {/* Bottom Bar */}
      <div className="bg-white py-4">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center space-x-8">
              <Link
                to="/terms"
                onClick={(e) => handleLinkClick(e, "/terms")}
                className="text-[11px] font-black tracking-widest text-gray-400 hover:text-green-900 transition-colors"
              >
                {t("footer.terms")}
              </Link>
              <Link
                to="/privacy"
                onClick={(e) => handleLinkClick(e, "/privacy")}
                className="text-[11px] font-black tracking-widest text-gray-400 hover:text-green-900 transition-colors"
              >
                {t("footer.privacy")}
              </Link>
              <Link
                to="/refund"
                onClick={(e) => handleLinkClick(e, "/refund")}
                className="text-[11px] font-black tracking-widest text-gray-400 hover:text-green-900 transition-colors"
              >
                {t("footer.refund")}
              </Link>
              <Link
                to="/shipping"
                onClick={(e) => handleLinkClick(e, "/shipping")}
                className="text-[11px] font-black tracking-widest text-gray-400 hover:text-green-900 transition-colors"
              >
                {t("footer.shipping")}
              </Link>
            </div>

            <p className="text-[11px] font-black tracking-widest text-gray-400 text-center md:text-right">
              © 2026 <span className="text-green-900">Storeview</span>{" "}
              {t("footer.proudly")}{" "}
              <a
                href="https://www.megascale.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-900 hover:text-green-800 transition-colors"
              >
                @Megascale
              </a>{" "}
           | Jivan Darshan{" "}
<span className="text-green-900 font-black">
  (NDS)-Storeview 
</span>{" "}
| {t("footer.rights")}

            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
