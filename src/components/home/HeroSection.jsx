import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext";

const HeroSection = () => {
  const { t } = useLanguage();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const counters = [
    { number: 2, suffix: " Lakh+", label: t("hero.impacted_lives") },
    { number: 100, suffix: "+", label: t("hero.workshops") },
    { number: 17, suffix: "+", label: t("hero.years_experience") },
    { number: 100, suffix: "%", label: t("hero.satisfaction") },
  ];

  return (
    <div className="relative pb-6 md:pb-6 ">
      {/* Hero Banner */}
      <div className="relative h-[100vh] md:h-[110vh]">
        <motion.img
          src={isMobile ? "/hero/MobileImage (1).png" : "/hero/HeroBanner.png"}
          alt="Hero Banner"
          className="w-full h-full object-cover shadow-lg"
          style={{ objectPosition: isMobile ? "center top" : "center center" }}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
        />

        {/* Subtle bottom fade on mobile */}
        {isMobile && (
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-white/60 via-white/30 to-transparent pointer-events-none z-10" />
        )}
      </div>

      {/* Stats card – fluid width, progressive max-width, no side overflow */}
      <div className="px-3 xs:px-4 sm:px-6 -mt-20 md:-mt-28 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`
            mx-auto w-full 
            max-w-md xs:max-w-lg sm:max-w-xl md:max-w-4xl lg:max-w-5xl
            bg-white/92 backdrop-blur-md 
            rounded-2xl shadow-xl border border-white/30
            p-4 xs:p-5 sm:p-6 md:p-8 lg:p-10
            box-border
          `}
        >
          {isMobile ? (
            // Mobile: tighter 2-column grid
            <div className="grid grid-cols-2 gap-3 xs:gap-4 sm:gap-6">
              {counters.map((item, idx) => (
                <motion.div
                  key={idx}
                  className="flex flex-col items-center justify-center bg-green-50/70 p-3 xs:p-4 rounded-xl border border-green-100/60 text-center min-w-0"
                  whileHover={{ scale: 1.04 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                >
                  <h2 className="text-2xl xs:text-3xl sm:text-4xl font-bold text-green-900 leading-tight">
                    {item.number}
                    {item.suffix}
                  </h2>
                  <p className="text-gray-700 text-xs xs:text-sm sm:text-base mt-1.5 sm:mt-2 font-medium leading-tight">
                    {item.label}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            // Desktop: row layout with safe spacing
            <div className="flex flex-wrap justify-center md:justify-around gap-5 sm:gap-6 lg:gap-10 xl:gap-12">
              {counters.map((item, idx) => (
                <CounterItem
                  key={idx}
                  number={item.number}
                  suffix={item.suffix}
                  label={item.label}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const CounterItem = ({ number, suffix, label }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 1800;
    const stepTime = 16;
    const increment = number / (duration / stepTime);

    const timer = setInterval(() => {
      start += increment;
      if (start >= number) {
        start = number;
        clearInterval(timer);
      }
      setCount(Math.floor(start));
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, number]);

  return (
    <motion.div
      ref={ref}
      className="text-center p-4 sm:p-5 lg:p-6 rounded-xl min-w-[130px] sm:min-w-[160px] bg-green-50/80 border border-green-100/50 flex-shrink-0"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      whileHover={{
        scale: 1.08,
        transition: { type: "spring", stiffness: 300 },
      }}
    >
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-900">
        {count}
        {suffix}
      </h2>
      <p className="text-gray-700 mt-2 text-sm sm:text-base lg:text-lg font-medium">
        {label}
      </p>
    </motion.div>
  );
};

export default HeroSection;
