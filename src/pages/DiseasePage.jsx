import React, { useState, useEffect } from "react";
import { 
  CheckCircle, ArrowRight, AlertTriangle, Zap, Target, Award 
} from "lucide-react";
import Card from "../components/home/Card";
import { useLanguage } from "../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL;

const DiseasePage = () => {
  const { language, t } = useLanguage();

  const [diseaseData, setDiseaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getToken = () => {
    return localStorage.getItem("token");
  };

  useEffect(() => {
    const fetchDiseases = async () => {
      try {
        const token = getToken();
        
        const response = await fetch(`${API_URL}/api/v1/site/diseases`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
          }
        });

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`);
        }

        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setDiseaseData(result.data[0]);
        } else {
          throw new Error("No disease data found");
        }
      } catch (err) {
        console.error("Failed to fetch disease data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDiseases();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-green-800">
            {t('common.loading') || 'Loading disease information...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !diseaseData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 text-red-600">
        <p>
          {t('common.failed_to_load') || 'Failed to load data. Please try again later.'}
        </p>
      </div>
    );
  }

  // Helper functions for API data (multi-language support)
  const getText = (field) => {
    if (!diseaseData || !field) return "";
    return diseaseData[field]?.[language] || diseaseData[field]?.["en"] || "";
  };

  const getArray = (field) => {
    if (!diseaseData || !field) return [];
    const arr = diseaseData[field] || [];
    return arr.map(item => 
      item?.[language] || item?.["en"] || ""
    );
  };

  // Dynamic content from API
  const diseaseT = {
    heroTitle: getText("heroTitle"),
    heroDesc: getText("heroDesc"),
    problemTitle: getText("problemTitle"),
    problemSubtitle: getText("problemSubtitle"),
    problemWhyPoints: getArray("problemWhyPoints"),
    problemWhatPoints: getArray("problemWhatPoints"),
    problemWhoPoints: getArray("problemWhoPoints"),
    
    suggestTitle1: getText("suggestTitle1") || getText("courseFocus1"),
    courseName1: getText("courseName1"),
    courseFocus1: getText("courseFocus1"),
    courseDesc1: getText("courseDesc1"),
    courseIncludes1: getArray("courseIncludes1"),
    
    courseLink1: diseaseData.courseLink1,
    ytLink: diseaseData.ytLink,
  };

  return (
    <div className="bg-green-50 text-gray-800 font-sans selection:bg-green-200">
      
      {/* HERO SECTION */}
      <section className="relative py-16 md:py-24 px-6 text-center bg-gradient-to-b from-green-100 to-green-50">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-green-900 leading-tight">
            {diseaseT.heroTitle}
          </h1>
          <p className="mt-8 text-lg md:text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
            {diseaseT.heroDesc}
          </p>
          <button className="mt-10 bg-green-800 hover:bg-green-900 text-white px-10 py-5 rounded-full font-bold text-lg transition-all shadow-xl flex items-center gap-2 mx-auto active:scale-95">
            {t('Courses.start_free_trial') || "Start 3-Day Free Trial"} 
            <ArrowRight size={22} />
          </button>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-green-900">
              {diseaseT.problemTitle}
            </h2>
            <p className="text-lg text-green-700 mt-2 font-medium">
              {diseaseT.problemSubtitle}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-[2rem] bg-green-50 border border-green-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6 text-green-800">
                <AlertTriangle size={28} />
                <h3 className="text-2xl font-bold text-green-900">Why It Happens</h3>
              </div>
              <ul className="space-y-4">
                {diseaseT.problemWhyPoints.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 text-base">
                    <span className="w-2 h-2 bg-green-600 rounded-full mt-2 shrink-0"></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-8 rounded-[2rem] bg-green-50 border border-green-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6 text-green-800">
                <Zap size={28} />
                <h3 className="text-2xl font-bold text-green-900">What Happens</h3>
              </div>
              <ul className="space-y-4">
                {diseaseT.problemWhatPoints.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 text-base">
                    <span className="w-2 h-2 bg-green-600 rounded-full mt-2 shrink-0"></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-8 rounded-[2rem] bg-green-50 border border-green-100 shadow-sm">
              <div className="flex items-center gap-3 mb-6 text-green-800">
                <Target size={28} />
                <h3 className="text-2xl font-bold text-green-900">Who Is Targeted</h3>
              </div>
              <ul className="space-y-4">
                {diseaseT.problemWhoPoints.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 text-base">
                    <span className="w-2 h-2 bg-green-600 rounded-full mt-2 shrink-0"></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* RECOMMENDED COURSE */}
      <section className="py-16 px-6 bg-green-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold text-green-900 text-center mb-12">
            {diseaseT.suggestTitle1}
          </h2>

          <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-green-100 grid md:grid-cols-5">
            <div className="md:col-span-2 bg-green-800 p-12 text-white text-center flex flex-col items-center justify-center">
              <Award size={64} className="mb-4 text-green-200" />
              <h4 className="text-2xl font-bold leading-tight">{diseaseT.courseFocus1}</h4>
              <p className="mt-6 text-green-100 text-sm italic opacity-80">Join 5,000+ successful students</p>
            </div>

            <div className="md:col-span-3 p-10 md:p-14 flex flex-col justify-center">
              <h3 className="text-3xl font-black text-green-900 mb-4">{diseaseT.courseName1}</h3>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">{diseaseT.courseDesc1}</p>

              <div className="grid sm:grid-cols-2 gap-4 mb-10">
                {diseaseT.courseIncludes1.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-base text-gray-800 font-semibold">
                    <CheckCircle className="text-green-600" size={20} />
                    {item}
                  </div>
                ))}
              </div>

              <a 
                href={diseaseT.courseLink1} 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 bg-green-800 text-white py-5 px-10 rounded-2xl font-bold text-xl hover:bg-green-900 transition-all shadow-lg active:scale-95"
              >
                {t('Courses.view_details') || "View Course"} 
                <ArrowRight size={24} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* WHY US SECTION - Now using translation from JSON */}
      <section className="py-16 px-6 bg-white">
        <h2 className="text-3xl font-extrabold text-green-900 text-center mb-12">
          {t('disease.why_choose_us')}
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {t('disease.why_us')?.map((item, i) => (
            <div 
              key={i} 
              className="bg-green-50 p-8 rounded-2xl border-b-8 border-green-600 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-xl font-black text-green-900 mb-3">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS / YOUTUBE */}
      <section className="py-16 px-6 bg-green-50 text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold text-green-900 mb-12">
          {t('disease.real_recovery_stories')}
        </h2>
        <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
          <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white">
            <iframe
              src={diseaseT.ytLink}
              className="w-full h-full"
              title="NDS Success Story 1"
              allowFullScreen
            />
          </div>
          <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white">
            <iframe
              src={diseaseT.ytLink}
              className="w-full h-full"
              title="NDS Success Story 2"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 px-6 bg-green-900 text-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black mb-6">
            {t('disease.start_healing_journey')}
          </h2>
          <p className="text-xl text-green-100 mb-12 opacity-90">
            {t('disease.take_control_health')}
          </p>
          <button className="bg-white text-green-900 hover:bg-green-50 px-12 py-5 rounded-full font-black text-xl transition-all shadow-2xl active:scale-95">
            {t('disease.join_full_course')}
          </button>
        </div>
      </section>

      {/* EXTERNAL CARD COMPONENT */}
      <div className="py-10">
        <Card />
      </div>
    </div>
  );
};

export default DiseasePage;