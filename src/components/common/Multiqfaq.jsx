import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

const LeafFAQ = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className="rounded-xl border border-green-100 bg-white mb-4 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
      whileHover={{ scale: 1.005 }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex justify-between items-center text-left bg-gradient-to-r from-white to-green-50 hover:from-green-50"
      >
        <span className="text-base md:text-lg font-semibold text-green-900 pr-4">
          {question}
        </span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown className="w-6 h-6 text-green-700" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="px-6 pb-6 pt-2 text-gray-700 leading-relaxed text-[15px] md:text-base">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQSection = ({ section, level = 0, openSections, toggleSection }) => {
  const isOpen = openSections[section.id] || false;
  const indent = level * 16;

  if (section.children?.length > 0) {
    return (
      <motion.div
        key={section.id}
        className="mb-6 rounded-2xl border border-green-100 bg-white overflow-hidden shadow-sm"
        style={{ marginLeft: `${indent}px` }}
        whileHover={{ scale: 1.005 }}
      >
        <button
          onClick={() => toggleSection(section.id)}
          className="w-full px-6 py-5 flex justify-between items-center bg-white hover:bg-green-50 text-left"
        >
          <span className="text-lg font-semibold text-green-900">{section.title}</span>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronDown className="w-6 h-6 text-green-700" />
          </motion.div>
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="px-4 pb-4">
                {section.children.map((child) => (
                  <FAQSection
                    key={child.id}
                    section={child}
                    level={level + 1}
                    openSections={openSections}
                    toggleSection={toggleSection}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  return <LeafFAQ question={section.question} answer={section.answer} />;
};

const FAQ = () => {
  const { t, language } = useLanguage();

  // Try to get faqData from multiple possible locations
  const faqData = useMemo(() => {
    // 1. Direct faqData key
    let data = t("faqData", { returnObjects: true });

    // 2. Inside faq.faqData
    if (!data || !Array.isArray(data)) {
      data = t("faq.faqData", { returnObjects: true });
    }

    // 3. Fallback to old items (if faqData not available)
    if (!data || !Array.isArray(data)) {
      const oldItems = t("faq.items", { returnObjects: true });
      if (Array.isArray(oldItems)) {
        return oldItems.map((item, idx) => ({
          id: `faq-${idx}`,
          question: item.question,
          answer: item.answer,
        }));
      }
    }

    return Array.isArray(data) ? data : [];
  }, [t, language]);   // Re-run when language changes

  const [openSections, setOpenSections] = useState({});

  const toggleSection = useCallback((id) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  return (
    <section className="bg-gradient-to-b from-white to-green-50 py-12 md:py-20">
      <Helmet>
        <title>FAQ - Jivan Darshan | New Diet System (NDS)</title>
        <meta name="description" content="Frequently Asked Questions about New Diet System (NDS)" />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
            {t("faq.title") || "Frequently Asked Questions"}
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            {t("faq.subtitle") || "Find answers to common questions about our programs and philosophy."}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* FAQ List */}
          <div className="lg:col-span-7">
            {faqData.length > 0 ? (
              faqData.map((section) => (
                <FAQSection
                  key={section.id}
                  section={section}
                  level={0}
                  openSections={openSections}
                  toggleSection={toggleSection}
                />
              ))
            ) : (
              <p className="text-center text-gray-500 py-12 text-lg">
                No FAQs available at the moment.
              </p>
            )}
          </div>

          {/* Image */}
          <div className="lg:col-span-5 hidden lg:block sticky top-8">
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="/FAQ/2.png"
                alt="Healthy Lifestyle"
                className="w-full h-auto object-cover rounded-3xl"
              />
            </div>
          </div>
        </div>

        <div className="text-center mt-16 text-gray-700">
          {t("faq.still_have_questions") || "Still have questions?"} {" "}
          <a href="/contact" className="text-green-900 font-semibold hover:underline">
            {t("faq.contact_team") || "Contact our team"}
          </a>{" "}
          {t("faq.happy_to_help") || "and we’ll be happy to help!"}
        </div>
      </div>
    </section>
  );
};

export default FAQ;