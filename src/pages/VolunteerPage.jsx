import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Minus } from "lucide-react";
import MultiStepFAQ from "../components/common/Multiqfaq";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { motion } from "framer-motion";

import { useLanguage } from "../context/LanguageContext";
import { Helmet } from "react-helmet-async";

const VolunteerPage = () => {
  const { t } = useLanguage();
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);

  const heroImages = [
    {
      url: "/Volunteer/Serve_Natural_Health_Awareness.png",
      alt: "Music session at Isha",
    },
    {
      url: "/Volunteer/Learn_Through_Practical Service.png",
      alt: "Craft activities",
    },
    {
      url: "/Volunteer/Organizing_NDS_Camp_Events.png",
      alt: "Group activities",
    },
    {
      url: "/Volunteer/Helping_in_Community_Kitchens.png",
      alt: "Community gathering",
    },
    {
      url: "/Volunteer/Content_Translation Support.png",
      alt: "Group activities",
    },
    {
      url: "/Volunteer/Personal_Example_ Mentorship.png",
      alt: "Group activities",
    },
  ];

  const activities = [
    {
      title: t("volunteer.activities.health_awareness.title"),
      description: t("volunteer.activities.health_awareness.desc"),
      image: "/Volunteer/Serve_Natural_Health_Awareness.png",
    },
    {
      title: t("volunteer.activities.practical_service.title"),
      description: t("volunteer.activities.practical_service.desc"),
      image:
        "/Volunteer/Learn_Through_Practical Service.png",
    },
    {
      title: t("volunteer.activities.nature.title"),
      description: t("volunteer.activities.nature.desc"),
      image:
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600",
    },
  ];

  const volunteerOptions = [
    {
      title: t("volunteer.options.awareness.title"),
      description: t("volunteer.options.awareness.desc"),
      duration: "Fixed Duration - 5 or 10 Days",
      requirement: "Inner Engineering Completion",
      image: "/Volunteer/Spreading_NDS_Awareness.png",
    },
    {
      title: t("volunteer.options.diet_guidance.title"),
      description: t("volunteer.options.diet_guidance.desc"),
      duration: "Fixed Duration - 10 Days",
      requirement: "Inner Engineering Completion",
      image: "/Volunteer/Diet_Guidance_Support.png",
    },
    {
      title: t("volunteer.options.events.title"),
      description: t("volunteer.options.events.desc"),
      duration: "Fixed Duration - 18 days",
      requirement: "Samyama Completion",
      image:
        "/Volunteer/Organizing_NDS_Camp_Events.png",
    },
    {
      title: t("volunteer.options.kitchen.title"),
      description: t("volunteer.options.kitchen.desc"),
      duration: "Fixed Duration - 10 Days",
      requirement: "Inner Engineering Completion",
      image:
        "/Volunteer/Helping_in_Community_Kitchens.png",
    },
    {
      title: t("volunteer.options.content.title"),
      description: t("volunteer.options.content.desc"),
      duration: "Fixed Duration - 10 Days",
      requirement: "Inner Engineering Completion",
      image:
        "/Volunteer/Content_Translation Support.png",
    },
    {
      title: t("volunteer.options.mentorship.title"),
      description: t("volunteer.options.mentorship.desc"),
      duration: "Fixed Duration - 10 Days",
      requirement: "Inner Engineering Completion",
      image:
        "/Volunteer/Personal_Example_ Mentorship.png",
    },
  ];

  const faqs = [
    {
      question: "Who can volunteer for the New Diet System?",
      answer:
        "Anyone who believes in natural living, disciplined food habits, and service-based learning can apply. A sincere interest in diet-based health is essential.",
    },
    {
      question: "Do I need prior experience in NDS?",
      answer:
        "Prior experience is helpful but not mandatory. Volunteers are guided through basic NDS principles before participating in activities.",
    },
    {
      question: "What kind of lifestyle is followed during volunteering?",
      answer:
        "Volunteers follow a simple, disciplined lifestyle based on natural food, fixed routines, and self-awareness. This helps maintain physical and mental clarity.",
    },
  ];

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div className="bg-linear-to-b from-green-50 to-white min-h-screen">
      <Helmet>
  <title>Volunteer With Jivan Darshan | New Diet System (NDS) Holistic Wellness Mission</title>
  <meta 
    name="description" 
    content="Join Jivan Darshan as a volunteer and help spread awareness of the New Diet System (NDS), holistic health workshops, natural diet system, detox programs, mental wellness and healthy lifestyle guidance across India." 
  />
  <link rel="canonical" href={window.location.origin + "/volunteer"} />
</Helmet>

      {/* Hero Section */}
      <section className="bg-linear-to-t from-white to-green-50  py-6 md:py-8 px-4 lg:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-8 lg:mb-10">
            <h1 className="text-3xl md:text-5xl font-bold text-green-900 leading-tight mb-3">
              {t("home.volunteer.title")}
            </h1>
            <p className="text-gray-700 text-base lg:text-lg md:w-2/3 mx-auto">
              {t("home.volunteer.subtitle")}
            </p>
          </div>

          <div className=" mx-auto">
            {/* Main Image Slider */}
            <Swiper
              modules={[Navigation, Thumbs]}
              navigation={{
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
              }}
              thumbs={{ swiper: thumbsSwiper }}
              className="rounded-2xl shadow-2xl"
              spaceBetween={10}
            >
              {heroImages.map((img, idx) => (
                <SwiperSlide key={idx}>
                  <img
                    src={img.url}
                    alt={img.alt}
                    // className="w-full h-[400px] md:h-[500px] object-cover rounded-2xl"
                    className="w-full h-[400px] md:h-[700px] object-cover rounded-lg"
                  />
                </SwiperSlide>
              ))}
              <div className="swiper-button-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow cursor-pointer text-green-50 hover:bg-green-50">
                <ChevronLeft className="w-5 h-5 text-green-900" />
              </div>
              <div className="swiper-button-next absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white rounded-full shadow cursor-pointer text-green-50 hover:bg-green-50">
                <ChevronRight className="w-5 h-5 text-green-900" />
              </div>
            </Swiper>

            {/* Thumbnails */}
            <Swiper
              onSwiper={setThumbsSwiper}
              modules={[Thumbs]}
              slidesPerView={4}
              spaceBetween={15}
              watchSlidesProgress
              className="mt-6"
            >
              {heroImages.map((img, idx) => (
                <SwiperSlide key={idx}>
                  <img
                    src={img.url}
                    alt={img.alt}
                    // className="w-full h-24 md:h-32 object-cover rounded-lg cursor-pointer border-2 border-transparent hover:border-green-600 transition-all duration-300"
                    className="w-full h-18 md:h-[200px] object-cover rounded-lg cursor-pointer border-2 border-transparent hover:border-green-600 transition-all duration-300"
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      <section className="bg-linear-to-b from-green-50 to-white py-8 lg:py-16 px-4 relative">
        {/* Vertical timeline line - left-aligned on small screens, center on large */}
        <div className="absolute  border-dashed border-2 border-green-700/50  left-4 top-0 bottom-0 w-0.5   md:left-1/2 md:transform md:-translate-x-1/2"></div>

        <div className="max-w-4xl mx-auto space-y-24 relative z-10">
          {activities.map((activity, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${idx % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-4 lg:gap-8 md:gap-12 relative`}
            >
              {/* Timeline dot - left on small, center on large */}
              <div
                className={`absolute -left-1.5 top-1/3 md:top-1/2 transform -translate-y-1/2 w-4 h-4 bg-green-800 rounded-full md:left-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2 z-20`}
              ></div>

              {/* Image */}
              {/* <div className={`w-full md:w-1/2 flex justify-center md:${idx % 2 === 0 ? "justify-start" : "justify-end"} relative z-10 pl-16 md:pl-0`}>
              <div className="relative w-64 h-64 md:w-72 md:h-72">
                <img
                  src={activity.image}
                  alt={activity.title}
                  className="rounded-2xl object-cover w-full h-full shadow-md   shadow-green-900/50 shadow- hover:scale-105 transition-transform duration-500 border-4 border-white"
                />
              </div>
            </div> */}
              <div
                className={`w-full md:w-1/2 flex justify-center relative z-10 pl-1 md:pl-0`}
              >
                <div className="relative w-64 h-64 md:w-72 md:h-72">
                  <img
                    src={activity.image}
                    alt={activity.title}
                    className="rounded-2xl object-cover w-full h-full shadow-md   shadow-green-900/50 shadow- hover:scale-105 transition-transform duration-500 border-4 border-white"
                  />
                </div>
              </div>
              {/* Text */}
              <div className="w-full md:w-1/2 text-center md:text-left relative z-10 pl-2 md:pr-0">
                <h3 className="text-2xl md:text-3xl font-semibold text-green-900 font-serif mb-3">
                  {activity.title}
                </h3>
                <p className="text-base md:text-lg leading-relaxed max-w-md mx-auto md:mx-0 text-gray-700">
                  {activity.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Can You Volunteer Section */}
      <section className="bg-linear-to-t from-white to-green-50 min-h-screen py-6 md:py-8 px-4 lg:px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-green-900 leading-tight text-center mb-3">
            {t("home.volunteer.how_title")}
          </h2>
          <p className="text-gray-700 text-base lg:text-lg md:w-2/3 mx-auto text-center mb-6 md:mb-8 lg:mb-10">
            {t("home.volunteer.how_subtitle")}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
            {volunteerOptions.map((option, idx) => (
              <div
                key={idx}
                className="group relative bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 ease-out transform hover:-translate-y-1 hover:scale-[1.02]"
              >
                {/* Image with overlay for depth */}
                <div className="relative">
                  <img
                    src={option.image}
                    alt={option.title}
                    className="w-full h-56 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* Subtle overlay for better text readability if needed, but keeping it light */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                <div className="py-3 px-4 lg:px-6 relative z-10">
                  {/* Title with fade-in animation on load */}
                  <h3 className="text-2xl font-bold text-green-900 mb-2 animate-fade-in-down">
                    {option.title}
                  </h3>

                  {/* Description with line clamp and subtle slide-up on hover */}
                  <p className="text-gray-700 mb-2 lg:mb-4 line-clamp-3 group-hover:translate-y-[-2px] transition-transform duration-300">
                    {option.description}
                  </p>

                  {/* Badges with staggered animation */}
                  {/* <div className="space-y-2 mb-2 lg:mb-4">
                    <span className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-lg text-sm font-medium animate-pulse-slow">
                      {option.duration}
                    </span>
                  </div> */}

                  {/* Button with ripple-like hover effect */}
                  {/* <button className="w-full bg-green-900 hover:bg-green-700 text-white text-base py-3 px-6 rounded-lg transition-all duration-300 relative overflow-hidden group-hover:ring-2 group-hover:ring-green-500/50">
                    <span className="relative z-10">Know More</span>
                    <span className="absolute inset-0 w-full h-full bg-white/20 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"></span>
                  </button> */}
                </div>
              </div>
            ))}
          </div>

          <style>{`
            @keyframes fade-in-down {
              from {
                opacity: 0;
                transform: translateY(-10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            .animate-fade-in-down {
              animation: fade-in-down 0.6s ease-out forwards;
            }
            
            @keyframes pulse-slow {
              0%, 100% {
                transform: scale(1);
              }
              50% {
                transform: scale(1.05);
              }
            }
            
            .animate-pulse-slow {
              animation: pulse-slow 2s ease-in-out infinite;
            }
            
            .animate-pulse-slow.delay-100 {
              animation-delay: 0.1s;
            }
            
            /* Stagger animations for multiple cards */
            .grid > div:nth-child(1) .animate-fade-in-down { animation-delay: 0.1s; }
            .grid > div:nth-child(2) .animate-fade-in-down { animation-delay: 0.2s; }
            .grid > div:nth-child(3) .animate-fade-in-down { animation-delay: 0.3s; }
          `}</style>
        </div>
      </section>

      <MultiStepFAQ />
    </div>
  );
};

export default VolunteerPage;
