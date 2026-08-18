import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

const FAQ = ({ isPage }) => {
  const { t } = useLanguage();
  const faqs = t("faq.items", { returnObjects: true });
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="bg-linear-to-b from-white to-green-50 py-6 md:py-16 px-4 md:px-12">
      {isPage && (
        <Helmet>
          <title>
            FAQ - Jivan Darshan | New Diet System - Natural Health Support
          </title>
          <meta
            name="description"
            content="Have questions about the New Diet System (NDS)? Reach out to the Jivan Darshan team for guidance on your holistic health journey."
            data-rh="true"
          />
          <link rel="canonical" href="https://jivandarshan.life/faq" />
        </Helmet>
      )}

      {/* 🌿 Header */}
      <div className="text-center mb-6 md:mb-8 lg:mb-10">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-5xl font-bold text-green-900 leading-tight mb-3"
        >
          {t("faq.title")}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-gray-700 text-base lg:text-lg md:w-2/3 mx-auto"
        >
          {t("faq.subtitle")}
        </motion.p>
      </div>

      {/* 🌱 2-Column Layout */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-center">
        {/* Left Side - Image */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex justify-center"
        >
          <img
            src="/FAQ/2.png"
            alt="Healthy Lifestyle"
            className="rounded-lg shadow-xl h-full w-full object-cover"
          />
        </motion.div>

        {/* Right Side - FAQ Accordion */}
        <div className="space-y-3 lg:space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              viewport={{ once: true }}
              className="bg-white border border-green-100 rounded-lg shadow-md hover:shadow-lg transition-all"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center px-3 py-3 lg:px-6 lg:py-5 text-left focus:outline-none"
              >
                <span className="text-[14px] md:text-[16px] lg:text-[18px] font-semibold text-green-900">
                  {faq.question}
                </span>
                <motion.span
                  animate={{ rotate: activeIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown className="cursor-pointer text-green-900 w-6 h-6" />
                </motion.span>
              </button>

              <AnimatePresence>
                {activeIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="overflow-hidden px-6 pb-5 text-gray-700 text-[16px]"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1, duration: 0.3 }}
                    >
                      {faq.answer}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>

      {/*  Bottom Note */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        viewport={{ once: true }}
        className="text-center mt-6 lg:mt-10 text-gray-700"
      >
        {t("faq.still_have_questions")}{" "}
        <a
          href="/contact"
          className="text-green-900 font-semibold hover:underline hover:text-green-700"
        >
          {t("faq.contact_team")}
        </a>{" "}
        {t("faq.happy_to_help")}
      </motion.div>
    </section>
  );
};

export default FAQ;
