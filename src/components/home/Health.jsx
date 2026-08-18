

import React, { useState } from "react";
import { Send, CheckCircle } from "lucide-react";

export default function RecipeEbookLanding() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (phoneNumber.length >= 10) {
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }
  };

  const dataimg = [
    "/book1.png",
    "/book2.png",
    "/book3.png",
    "/book4.png",
    "/book5.png",
    "/book6.png",
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 via-green-50 to-green-50 flex items-center justify-center px-4 pb-6 sm:py-14 md:py-20">
      <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
        {/* Left Section */}
        <div className="space-y-6 animate-fade-in text-center md:text-left">
          <h1 className="mb-3 text-3xl md:text-5xl font-bold text-green-900 leading-tight">
            Free Recipe <span className="text-green-600">eBook</span>
          </h1>

          <div className="space-y-4 text-gray-700 text-base sm:text-lg">
            <div className="flex items-start gap-3 justify-center md:justify-start">
              <div className="w-2 h-2 bg-green-200 rounded-full mt-2 flex-shrink-0"></div>
              <p>
                This e-book is packed with{" "}
                <strong>20+ mouthwatering recipes</strong> that replace junk
                food with clean.
              </p>
            </div>

            <div className="flex items-start gap-3 justify-center md:justify-start">
              <div className="w-2 h-2 bg-green-200 rounded-full mt-2 flex-shrink-0"></div>
              <p>
                It contains <strong>Satvic swaps</strong> – from creamy ice
                cream to crunchy cookies, rich chocolates, and even spreads and
                ketchup!
              </p>
            </div>

            <div className="flex items-start gap-3 justify-center md:justify-start">
              <div className="w-2 h-2 bg-green-200 rounded-full mt-2 flex-shrink-0"></div>
              <p>
                <strong>Download now</strong> to indulge guilt-free!
              </p>
            </div>
          </div>

          {/* Input Field */}
          <div className="mt-6 sm:mt-8 w-full">
            <div className="  flex items-center bg-white rounded-full shadow-lg p-2 pr-0 border-2 border-green-300 focus-within:border-green-400 transition-all max-w-md mx-auto md:mx-0">
              <div className="flex items-center gap-2 px-2 sm:px-3">
                <span className="text-xl sm:text-2xl mb-1">🇮🇳</span>
                <span className="text-gray-600 font-medium">+91</span>
              </div>
              <input
                type="tel"
                placeholder="Enter your WhatsApp number"
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
                className="flex-1 outline-none text-gray-700 placeholder-gray-400 text-base sm:text-lg px-1 sm:px-2"
              />
              <button
                onClick={handleSubmit}
                disabled={phoneNumber.length < 10}
                className="cursor-pointer bg-green-900 hover:bg-green-700 text-white rounded-full p-2 sm:p-3 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitted ? (
                  <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <Send className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </button>
            </div>

            {phoneNumber.length > 0 && phoneNumber.length < 10 && (
              <p className="text-sm text-red-500 mt-2 text-center md:text-left">
                Please enter a valid 10-digit number
              </p>
            )}
            {submitted && (
              <p className="text-sm text-green-900 mt-2 text-center md:text-left font-medium">
                ✓ Sent! Check your WhatsApp
              </p>
            )}
          </div>
        </div>

        {/* Right Section (Floating Card + Book Grid) */}
        {/* <div className="relative animate-float flex justify-center md:justify-start">
          <div className="absolute -top-4 -right-4 sm:-top-6 sm:right-35 w-12 h-12 sm:w-16 sm:h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg z-10">
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 text-white"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884" />
            </svg>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500 max-w-xs sm:max-w-sm md:max-w-md w-full">
            <div className="p-5 sm:p-8 bg-linear-to-br from-green-100 to-green-200">
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg">
                <div className="text-center mb-4">
                  <p className="text-sm text-green-600 font-semibold tracking-wide">
                    SATVIC MOVEMENT
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mt-2 leading-snug">
                    20+ SNACK<br />REPLACEMENT<br />RECIPES
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-2">
                    Clean swaps to some of your favourite junk foods
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  {dataimg.map((img, index) => (
                    <div
                      key={index}
                      className="aspect-square rounded-xl overflow-hidden shadow-md hover:scale-105 transition-all duration-300"
                    >
                      <img
                        src={img}
                        alt={`Book ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div> */}
      
         {/* Right Image */}
         <div className="relative animate-float">
           <div className="absolute -top-4 -right-4 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg z-10">
             <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="currentColor">
               <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
             </svg>
           </div>
         
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="p-8 bg-linear-to-br from-green-100 to-green-200">
                <div className="bg-white rounded-2xl p-6 shadow-lg">
                  <div className="text-center mb-4">
                    <p className="text-sm text-green-600 font-semibold tracking-wide">SATVIC MOVEMENT</p>
                    <h2 className="text-3xl font-bold text-gray-800 mt-2">
                      20+ SNACK<br/>REPLACEMENT<br/>RECIPES
                    </h2>
                    <p className="text-sm text-gray-600 mt-2">Clean swaps to some of your favourite junk foods</p>
                  </div>
               
                  {/* <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="aspect-square bg-orange-200 rounded-lg"></div>
                    <div className="aspect-square bg-red-200 rounded-lg"></div>
                    <div className="aspect-square bg-yellow-200 rounded-lg"></div>
                    <div className="aspect-square bg-green-200 rounded-lg"></div>
                    <div className="aspect-square bg-green-200 rounded-lg"></div>
                    <div className="aspect-square bg-pink-200 rounded-lg"></div>
                  </div> */}
                   <div className="grid grid-cols-3 gap-4">
          {dataimg.map((img, index) => (
            <div
              key={index}
              className="aspect-square rounded-xl overflow-hidden shadow-lg hover:scale-105 transition-all duration-300"
            >
              <img
                src={img}
                alt={`Book ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
                </div>
              </div>
            </div>
          </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </div>
  );
}
