import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, ArrowRight, HeartPulse } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL;
const token =localStorage.getItem("token")

const Diseases = () => {
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDiseases = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/site/diseases`,{
              headers: { 'Content-Type': 'application/json' },
        });
        const json = await res.json();
        if (json.success) {
          setDiseases(json.data || []);
        }
      } catch (err) {
        console.error("Error fetching diseases:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDiseases();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="w-12 h-12 border-4 border-green-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-green-50 min-h-screen pt-12 pb-20 px-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-3xl md:text-5xl font-bold text-green-900 mb-4">
            {language === 'hi' ? 'प्राकृतिक रोग देखभाल' : language === 'gu' ? 'કુદરતી રોગની સંભાળ' : 'Natural Disease Care'}
          </h1>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto leading-relaxed">
            {language === 'hi' 
              ? 'हमारी प्राचीन चिकित्सा पद्धतियों और प्राकृतिक जीवन शैली के माध्यम से अपने स्वास्थ्य को पुनः प्राप्त करें।' 
              : language === 'gu' 
                ? 'અમારી પ્રાચીન પદ્ધતિઓ અને કુદરતી જીવનશૈલી દ્વારા તમારું સ્વાસ્થ્ય પુનઃપ્રાપ્ત કરો.' 
                : 'Reclaim your health through our ancient healing techniques and a natural lifestyle oriented toward root-cause resolution.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {diseases.map((disease) => {
            const name = disease.name?.[language] || disease.name?.en || "Disease";
            const desc = disease.heroDesc?.[language] || disease.heroDesc?.en || "";
            
            return (
              <div 
                key={disease._id}
                onClick={() => navigate(`/diseases/${disease.slug}`)}
                className="bg-white rounded-3xl overflow-hidden shadow-xl border border-green-100 hover:shadow-2xl transition-all duration-300 group cursor-pointer flex flex-col"
              >
                <div className="h-48 overflow-hidden relative">
                  {disease.thumbnail ? (
                    <img 
                      src={`${API_URL}${disease.thumbnail}`} 
                      alt={name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full bg-green-900 flex items-center justify-center">
                      <HeartPulse size={48} className="text-green-300 opacity-20" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-green-900 flex items-center gap-1 shadow-sm">
                    <Activity size={12} />
                    ROOT CAUSE HEALING
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-green-900 mb-3 leading-tight group-hover:text-green-700 transition-colors">
                    {name}
                  </h3>
                  <p className="text-gray-600 mb-8 line-clamp-3 text-sm leading-relaxed">
                    {desc}
                  </p>
                  
                  <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between text-green-900 font-bold group-hover:translate-x-1 transition-transform">
                    <span>{language === 'hi' ? 'अधिक जानें' : language === 'gu' ? 'વધારે જાણો' : 'Learn More'}</span>
                    <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {diseases.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[3rem] shadow-inner border-2 border-dashed border-green-200">
            <Activity size={48} className="mx-auto text-green-200 mb-4" />
            <h3 className="text-xl font-bold text-green-900">No disease guides available yet.</h3>
            <p className="text-gray-500 mt-2">Check back soon for our comprehensive natural healing guides.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Diseases;
