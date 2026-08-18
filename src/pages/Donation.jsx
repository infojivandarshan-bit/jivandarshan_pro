import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Heart,
  Building2,
  BookOpen,
  Users,
  Droplet,
  TreePine,
  Handshake,
  Mail,
  Calendar,
  HandHeart,
  Copy,
  CheckCircle2,
  PhoneCall,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";
import { useLanguage } from "../context/LanguageContext";
import { Helmet } from "react-helmet-async";

export default function DonationPage() {
  const { t } = useLanguage();
  const [hoveredCard, setHoveredCard] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Contact Form State (currently unused in the visible part — kept for completeness)
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Donation Form State
  const [donationForm, setDonationForm] = useState({
    donorName: "",
    email: "",
    phone: "",
    amount: "",
    customAmount: "",
    purpose: "Annadanam", // default key — will be translated in <option>
    message: "",
  });
  const [donationSubmitted, setDonationSubmitted] = useState(false);

  const donationAmounts = [500, 1000, 2500, 5000, 10000];

  // Use translated purpose labels (from t("home.donation.purposes.xxx"))
  const donationPurposeKeys = [
    "annadanam",
    "infrastructure",
    "corpus",
    "general",
    "conscious_planet",
    "save_soil",
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleContactChange = (e) => {
    setContactForm({ ...contactForm, [e.target.name]: e.target.value });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    console.log("Contact Form Submitted:", contactForm);
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    }, 3000);
  };

  const handleDonationChange = (e) => {
    setDonationForm({ ...donationForm, [e.target.name]: e.target.value });
  };

  const handleAmountSelect = (amount) => {
    setDonationForm({
      ...donationForm,
      amount: amount.toString(),
      customAmount: "",
    });
  };

  const handleDonationSubmit = async (e) => {
    e.preventDefault();
    // Validation
    if (!validateEmail(donationForm.email)) {
      toast.error(t("home.donation.invalid_email")); // ← you may add this key if needed
      return;
    }
    if (donationForm.phone && !validatePhone(donationForm.phone)) {
      toast.error(t("home.donation.invalid_phone")); // ← you may add this key if needed
      return;
    }
    try {
      const finalAmount = donationForm.customAmount || donationForm.amount;
      if (!finalAmount) {
        toast.error(t("home.donation.select_amount")); // ← you may add this key
        return;
      }
      const response = await api.post("/site/donation", {
        ...donationForm,
        amount: finalAmount,
      });
      if (response.data.success) {
        setDonationSubmitted(true);
        toast.success(t("home.donation.success_toast"));
      }
    } catch (error) {
      console.error("Donation Submission Error:", error);
      toast.error(
        error.response?.data?.message ||
          t("home.donation.submit_failed") // ← you may add this key
      );
    }
  };

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const validatePhone = (phone) => {
    return String(phone).match(/^[6-9]\d{9}$/);
  };

  return (
    <>
    <Helmet>
         <title>Jivan Darshan - New Diet System | Donation - Support Our Initiatives</title>
        <meta name="description" content="Support Jivan Darshan's mission through donations. Contribute to Annadanam, Spiritual Infrastructure, and Conscious Planet initiatives." data-rh="true" />
        <link rel="canonical" href="https://jivandarshan.life/donation" />
      </Helmet>
    <div className="bg-gradient-to-b from-green-50 to-white min-h-screen">
      {/* Hero Swiper Section — currently commented out in your code */}

      {/* Main Donation & Contact Section */}
      <div className="bg-gradient-to-t from-white to-green-50 py-8 lg:py-16 px-4 lg:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-green-900 text-center mb-3">
            {t("home.donation.hero_title")}
          </h2>

          <div className="bg-white rounded-2xl shadow-xl p-4 md:p-12">
            {/* Donation Form */}
            <div className="animate-fadeIn">
              <h3 className="text-xl lg:text-2xl mb-3 font-bold text-green-900 mt-2 text-start">
                {t("home.donation.form_title")}
              </h3>

              {donationSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-50 border-2 border-green-200 rounded-[2.5rem] p-8 md:p-12 text-center shadow-2xl shadow-green-900/10"
                >
                  <div className="w-24 h-24 bg-green-900 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <CheckCircle2 size={48} className="text-white" />
                  </div>
                  <h4 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 uppercase tracking-tighter">
                    {t("home.donation.success_title").split(" ")[0]}{" "}
                    <span className="text-green-900">
                      {t("home.donation.success_title").split(" ")[1]}
                    </span>
                  </h4>
                  <p className="text-gray-600 font-medium text-lg max-w-lg mx-auto mb-10 leading-relaxed">
                    {t("home.donation.success_message_1")}{" "}
                    <span className="font-bold text-gray-900">
                      {donationForm.phone || t("home.donation.phone")}
                    </span>{" "}
                    {t("home.donation.success_message_2")}
                  </p>

                  <div className="bg-white rounded-3xl p-8 border border-green-100 shadow-sm text-left mb-10">
                    <div className="flex items-center gap-3 mb-6">
                      <Building2 className="text-green-900" size={24} />
                      <h5 className="text-xs font-black uppercase tracking-widest text-green-900">
                        {t("home.donation.bank_details")}
                      </h5>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center group">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            {t("home.donation.account_name")}
                          </p>
                          <p className="font-bold text-gray-900">
                            Jivan Darshan Foundation
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText("Jivan Darshan Foundation");
                            toast.success("Copied!");
                          }}
                          className="p-2 text-gray-300 hover:text-green-900 transition-colors"
                        >
                          <Copy size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="group">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            {t("home.donation.bank_name")}
                          </p>
                          <p className="font-bold text-gray-900">ICICI Bank</p>
                        </div>
                        <div className="group">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            {t("home.donation.ifsc_code")}
                          </p>
                          <p className="font-bold text-gray-900">ICIC0001234</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center group">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            {t("home.donation.account_number")}
                          </p>
                          <p className="text-xl font-black text-green-900">
                            98765432101234
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText("98765432101234");
                            toast.success("Copied!");
                          }}
                          className="p-2 text-gray-300 hover:text-green-900 transition-colors"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 justify-center">
                    <div className="flex items-center justify-center gap-3 px-8 py-4 bg-green-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">
                      <PhoneCall size={16} />
                      {t("home.donation.call_soon")}
                    </div>
                    <button
                      onClick={() => {
                        setDonationSubmitted(false);
                        setDonationForm({
                          donorName: "",
                          email: "",
                          phone: "",
                          amount: "",
                          customAmount: "",
                          purpose: "Annadanam",
                          message: "",
                        });
                      }}
                      className="px-8 py-4 bg-gray-100 text-gray-500 hover:text-gray-900 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                    >
                      {t("home.donation.another_request")}
                    </button>
                  </div>

                  <p className="mt-8 text-gray-400 text-xs font-bold uppercase tracking-widest">
                    {t("home.donation.save_details")}
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleDonationSubmit} className="space-y-3 lg:space-y-6">
                  <div className="grid md:grid-cols-2 gap-3 lg:gap-6">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        {t("contact.form.full_name")} *
                      </label>
                      <input
                        type="text"
                        name="donorName"
                        value={donationForm.donorName}
                        onChange={handleDonationChange}
                        required
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                        placeholder={t("contact.form.placeholder_name")}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        {t("contact.form.email")} *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={donationForm.email}
                        onChange={handleDonationChange}
                        required
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                        placeholder={t("contact.form.placeholder_email")}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3 lg:gap-6">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        {t("home.appointment.form.phone")}
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={donationForm.phone}
                        onChange={handleDonationChange}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                        placeholder={t("home.appointment.form.placeholder_phone")}
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        {t("home.donation.donation_purpose")} *
                      </label>
                      <select
                        name="purpose"
                        value={donationForm.purpose}
                        onChange={handleDonationChange}
                        required
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                      >
                        {donationPurposeKeys.map((key) => (
                          <option key={key} value={key}>
                            {t(`home.donation.purposes.${key}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-3">
                      {t("home.donation.select_amount")} *
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-4">
                      {donationAmounts.map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => handleAmountSelect(amount)}
                          className={`py-2 px-4 rounded-lg font-semibold transition-all duration-300 ${
                            donationForm.amount === amount.toString()
                              ? "bg-green-900 text-white shadow-lg"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          ₹{amount}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      name="customAmount"
                      value={donationForm.customAmount}
                      onChange={handleDonationChange}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                      placeholder={t("home.donation.custom_amount_placeholder")}
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      {t("home.donation.message_label")}
                    </label>
                    <textarea
                      name="message"
                      value={donationForm.message}
                      onChange={handleDonationChange}
                      rows="4"
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-900 focus:outline-none transition-colors"
                      placeholder={t("home.donation.note_placeholder")}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-green-900 hover:bg-green-700 text-white text-base sm:text-lg py-3 px-2 rounded-lg transition-colors duration-300 flex items-center justify-center"
                  >
                    <Heart className="mr-2" size={24} />
                    {t("home.donation.proceed_payment")}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Featured Section */}
      <div className="bg-gradient-to-t from-white to-green-50 py-6 md:py-16 px-4 lg:px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-green-900 mb-4 text-center">
            {t("home.donation.featured")}
          </h2>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative h-64 md:h-auto">
                <div className="absolute top-4 left-4 bg-green-900 text-white px-4 py-2 rounded-lg font-semibold">
                  {t("home.donation.featured")}
                </div>
                <img
                  src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80"
                  alt="Annadanam"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 md:p-12 flex flex-col justify-center">
                <h3 className="text-xl md:text-2xl font-bold text-green-900 mb-4">
                  {t("home.donation.donate_annadanam").replace("Donate for ", "")}
                </h3>
                <p className="text-gray-700 text-base lg:text-lg mb-4 md:mb-6 leading-relaxed">
                  {t("home.donation.annadanam_description")}
                </p>
                <button className="bg-green-900 hover:bg-green-700 text-white py-3 px-6 rounded-lg transition-colors duration-300 self-start">
                  {t("home.donation.donate_annadanam")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conscious Planet Section — similar updates can be applied */}

      {/* Offline Donation Options */}
      <div className="bg-gradient-to-t from-white to-green-50 py-6 md:py-16 px-4 lg:px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-green-900 mb-3 text-center">
            {t("home.donation.offline_options")}
          </h2>
          <p className="text-gray-700 text-base lg:text-lg md:w-2/3 mx-auto text-center mb-6 md:mb-8 lg:mb-10">
            {t("home.donation.offline_options_subtitle")}
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail size={40} className="text-green-700" />
              </div>
              <h3 className="text-2xl font-bold text-green-900 mb-4">
                {t('home.donation.cheque_demand_draft')}
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {t("home.donation.tax_exempt")}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Calendar size={40} className="text-green-700" />
              </div>
              <h3 className="text-2xl font-bold text-green-900 mb-4">{t('home.donation.ach')}</h3>
              <p className="text-gray-700 mb-6 leading-relaxed">
                {t("home.donation.ach_desc")}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <HandHeart size={40} className="text-green-700" />
              </div>
              <h3 className="text-2xl font-bold text-green-900 mb-4">
                {t("home.donation.inkind")}
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {t("home.donation.inkind_desc")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer — add if needed */}
    </div>
    </>
  );
}