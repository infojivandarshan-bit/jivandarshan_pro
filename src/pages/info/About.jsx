import React from "react";
import OurTeam from "./OurTeam";
import { ShieldCheck, Zap, Leaf } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

const About = () => {
  const { t } = useLanguage();

  const aboutData = {
    intro: {
      title: t("about.intro.title"),
      subtitle: t("about.intro.subtitle"),
      description: t("about.intro.desc"),
      img: "/About/0.png",
    },

    journey: {
      title: t("about.journey.title"),
      description: t("about.journey.desc"),
      img: "/About/1.png",
    },

    values: [
      {
        icon: <ShieldCheck size={40} className="text-green-800" />,
        title: t("about.values.integrity.title"),
        description: t("about.values.integrity.desc"),
      },
      {
        icon: <Zap size={40} className="text-green-800" />,
        title: t("about.values.sustainability.title"),
        description: t("about.values.sustainability.desc"),
      },
      {
        icon: <Leaf size={40} className="text-green-800" />,
        title: t("about.values.empowerment.title"),
        description: t("about.values.empowerment.desc"),
      },
    ],
  };

  // ────────────────────────────────────────────────
  //  Corrected: using real keys from your JSON
  // ────────────────────────────────────────────────
  const activities = [
    {
      title: t("about.vision.title"),                   
      description: [
        t("about.vision.intro"),                         
        t("about.vision.points.0"),
        t("about.vision.points.1"),
        t("about.vision.points.2"),
        t("about.vision.points.3"),
        t("about.vision.points.4"),
        t("about.vision.points.5"),
        "",                                             
        t("about.vision.conclusion")                   
      ].join("\n• ").trim(),                             
      image: "/About/1.png",
    },
    {
      title: t("about.mission.title"),                  
      description: [
        t("about.mission.tagline"),                      
        "",
        t("about.mission.description"),                 
        "",
        t("about.mission.goals_intro"),                 
        t("about.mission.goals.0"),
        t("about.mission.goals.1"),
        t("about.mission.goals.2"),
        t("about.mission.goals.3"),
        t("about.mission.goals.4"),
        "",
        t("about.mission.belief")                        
      ].join("\n• ").trim(),
      image: "/About/2.png",
    },
    {
      title: t("about.what_we_do.title"),
      description: t("about.what_we_do.desc"),
      image: "/About/3.png",
    },
  ];

  return (
    <div className="bg-linear-to-b from-white to-green-50 min-h-screen py-8 md:py-8 px-4 lg:px-6 md:px-12 overflow-x-hidden">
      <Helmet>
        <title>About Us | Jivan Darshan - New Diet System (NDS) Mission</title>
        <meta
          name="description"
          content="Surat NDS. Learn about the mission, vision, and core values of Jivan Darshan. Discover how the New Diet System (NDS) movement is transforming lives through natural healing."
          data-rh="true"
        />
        <link rel="canonical" href="https://jivandarshan.life/about" />
      </Helmet>

      {/* Hero Section ─ unchanged */}
      <section className="max-w-7xl m-auto relative flex flex-col md:flex-row items-center gap-10">
        <div className="md:w-1/2 space-y-6 text-center md:text-start">
          <h1 className="text-3xl md:text-5xl font-bold text-green-900 leading-tight mb-3">
            {aboutData.intro.title}
          </h1>
          <p className="text-gray-700 text-base lg:text-lg whitespace-pre-line">
            {aboutData.intro.description}
          </p>
        </div>
        <div className="md:w-1/2 relative">
          <img
            src={aboutData.intro.img}
            alt="Intro"
            className="w-full rounded-3xl shadow-2xl transform hover:scale-105 transition duration-500"
          />
          <div className="absolute -top-10 -left-10 w-35 h-35 bg-green-200 rounded-full opacity-40 animate-pulse"></div>
          <div className="absolute -bottom-10 -right-10 w-35 h-35 bg-green-300 rounded-full opacity-30 animate-pulse"></div>
        </div>
      </section>

      {/* Timeline section */}
      <section className="bg-linear-to-b from-green-50 to-white py-6 lg:py-16 px-4 relative mt-20">
        <div className="absolute border-dashed border-2 border-green-700/50 left-4 top-0 bottom-0 w-0.5 md:left-1/2 md:transform md:-translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto space-y-24 relative z-10">
          {activities.map((activity, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${idx % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-4 lg:gap-8 md:gap-12 relative`}
            >
              <div
                className={`absolute -left-1.5 top-1/4 md:top-1/2 transform -translate-y-1/2 w-4 h-4 bg-green-800 rounded-full md:left-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2 z-20`}
              ></div>

              <div className="w-full md:w-1/2 flex justify-center relative z-10 pl-2 md:pl-0">
                <div className="relative w-64 h-64 md:w-120 md:h-120">
                  <img
                    src={activity.image}
                    alt={activity.title}
                    className="rounded-2xl object-cover w-full h-full shadow-md shadow-green-900/50 hover:scale-105 transition-transform duration-500 border-4 border-white"
                  />
                </div>
              </div>

              <div className="w-full md:w-1/2 text-center md:text-left relative z-10 pl-2 md:px-10">
                <h3 className="text-2xl md:text-3xl font-semibold text-green-900 font-serif mb-1">
                  {activity.title}
                </h3>

                <p
                  className="text-base md:text-lg leading-relaxed max-w-md mx-auto md:mx-0 text-gray-700 whitespace-pre-line"
                  dangerouslySetInnerHTML={{ __html: activity.description }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Values section */}
      <section className="py-6 lg:py-16 text-center">
        <h2 className="text-3xl md:text-5xl font-bold text-green-900 mb-2">
          {t("about.values.title")}
        </h2>
        <p className="text-gray-700 text-base lg:text-lg mb-6 md:mb-8 lg:mb-10 max-w-2xl mx-auto">
          {t("about.values.subtitle")}
        </p>

        <div className="grid gap-4 lg:gap-8 md:grid-cols-3 px-0 md:px-12">
          {aboutData.values.map((val, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 p-4 lg:p-8 flex flex-col items-center text-center"
            >
              <div className="bg-green-100 p-4 rounded-full mb-3">
                {val.icon}
              </div>
              <h3 className="text-2xl font-semibold text-green-900 mb-3">
                {val.title}
              </h3>
              <p className="text-gray-700 text-base leading-relaxed whitespace-pre-line">
                {val.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <OurTeam />
    </div>
  );
};

export default About;