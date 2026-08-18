// import React, { useEffect, useRef, useState } from "react";
// import { motion } from "framer-motion";
// import { FaLinkedin, FaTwitter, FaInstagram } from "react-icons/fa";
// import { ChevronLeft, ChevronRight } from "lucide-react";
// import { useLanguage } from "../../context/LanguageContext";

// const API_URL = import.meta.env.VITE_API_URL;
// const API_BASE = `${API_URL}/api/v1/site/team`;

// const OurTeam = () => {
//   const { t } = useLanguage();
//   const [teamMembers, setTeamMembers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const sliderRef = useRef(null);

//   useEffect(() => {
//     const fetchTeam = async () => {
//       try {
//         const res = await fetch(API_BASE);
//         if (!res.ok) throw new Error("Failed");
//         const data = await res.json();
//         setTeamMembers(
//           data.filter((m) => (m.status || "").toLowerCase() === "active"),
//         );
//       } catch {
//         setError(t("home.team.failed"));
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchTeam();
//   }, []);

//   const scroll = (direction) => {
//     if (!sliderRef.current) return;

//     const cardWidth = sliderRef.current.firstChild.offsetWidth;
//     sliderRef.current.scrollBy({
//       left: direction === "left" ? -cardWidth : cardWidth,
//       behavior: "smooth",
//     });
//   };

//   if (loading)
//     return (
//       <div className="py-12 text-center text-green-700">
//         {t("home.team.loading")}
//       </div>
//     );
//   if (error)
//     return <div className="py-12 text-center text-red-600">{error}</div>;

//   return (
//     <section className=" pt-8 lg:pt-16 lg:pb-6 px-4">
//       <div className="max-w-7xl mx-auto">
//         {/* Heading */}
//         <div className="text-center mb-8 lg:mb-12">
//           <h2 className="text-3xl sm:text-5xl font-bold text-green-900 mb-3">
//             {t("home.team.title")}
//           </h2>
//           <p className="text-gray-700 max-w-xl mx-auto">
//             {t("home.team.subtitle")}
//           </p>
//         </div>

//         <div className="relative">
//           {/* Left Arrow */}
//           {teamMembers.length > 3 && (
//             <button
//               onClick={() => scroll("left")}
//               className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:scale-110 transition hidden lg:block"
//             >
//               <ChevronLeft className="w-6 h-6 text-green-900" />
//             </button>
//           )}

//           {/* Right Arrow */}
//           {teamMembers.length > 3 && (
//             <button
//               onClick={() => scroll("right")}
//               className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:scale-110 transition hidden lg:block"
//             >
//               <ChevronRight className="w-6 h-6 text-green-900" />
//             </button>
//           )}

//           {/* Mobile Arrows (always show to guide users, or hide if no scroll) */}
//           <button
//             onClick={() => scroll("left")}
//             className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:scale-110 transition lg:hidden"
//           >
//             <ChevronLeft className="w-6 h-6 text-green-900" />
//           </button>
//           <button
//             onClick={() => scroll("right")}
//             className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:scale-110 transition lg:hidden"
//           >
//             <ChevronRight className="w-6 h-6 text-green-900" />
//           </button>

//           {/* Cards */}
//           <motion.div
//             ref={sliderRef}
//             className={`
//               flex gap-6 px-10
//               overflow-x-auto overflow-y-hidden
//               scroll-smooth
//               snap-x snap-mandatory
//               hide-scrollbar
//               ${teamMembers.length <= 4 ? "lg:justify-center" : "justify-start"}
//             `}
//           >
//             {teamMembers.map((member, idx) => (
//               <div
//                 key={member._id || idx}
//                 className="
//                   snap-center flex-shrink-0
//                   w-[85vw] sm:w-[300px] lg:w-[220px]
//                   bg-white rounded-2xl overflow-hidden
//                 "
//               >
//                 {/* Image */}
//                 <div className="h-[260px] overflow-hidden">
//                   {member.avatar || member.image ? (
//                     <img
//                       src={member.avatar || member.image}
//                       alt={member.name}
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     <div className="w-full h-full bg-green-100 flex items-center justify-center text-6xl font-bold text-green-700">
//                       {member.name?.[0] || "?"}
//                     </div>
//                   )}
//                 </div>

//                 {/* Content */}
//                 <div className="p-4 text-center">
//                   <h3 className="text-lg font-semibold text-gray-800">
//                     {member.name}
//                   </h3>
//                   <p className="text-sm font-medium text-gray-600 mt-1">
//                     {member.designation || "Team Member"}
//                   </p>

//                   {member.bio && (
//                     <p className="text-gray-500 text-sm mt-3 line-clamp-3">
//                       {member.bio}
//                     </p>
//                   )}

//                   <div className="flex justify-center gap-5 mt-4">
//                     {member.linkedin && (
//                       <FaLinkedin className="text-blue-600 text-xl cursor-pointer hover:scale-110" />
//                     )}
//                     {member.twitter && (
//                       <FaTwitter className="text-sky-500 text-xl cursor-pointer hover:scale-110" />
//                     )}
//                     {member.instagram && (
//                       <FaInstagram className="text-pink-600 text-xl cursor-pointer hover:scale-110" />
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </motion.div>
//         </div>
//       </div>

//       <style>
//         {`
//         .hide-scrollbar {
//           scrollbar-width: none;        
//           -ms-overflow-style: none;    
//         }

//         .hide-scrollbar::-webkit-scrollbar {
//           display: none;              
//         }
//       `}
//       </style>
//     </section>
//   );
// };

// export default OurTeam;
















import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaLinkedin, FaTwitter, FaInstagram } from "react-icons/fa";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL;
const API_BASE = `${API_URL}/api/v1/site/team`;

/**
 * 🌍 Language helper (same concept as FAQ)
 */
const getLangText = (field, lang) => {
  if (!field) return "";

  if (typeof field === "object") {
    return field[lang] || field.en || "";
  }

  return field;
};

const OurTeam = () => {
  const { t, language } = useLanguage();

  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const sliderRef = useRef(null);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error("Failed");

        const data = await res.json();

        setTeamMembers(
          data
            .filter((m) => (m.status || "").toLowerCase() === "active")
            .sort((a, b) => (a.order || 0) - (b.order || 0)) // ✅ sort by order
        );
      } catch {
        setError(t("home.team.failed"));
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [t]);

  const scroll = (direction) => {
    if (!sliderRef.current) return;

    const cardWidth = sliderRef.current.firstChild.offsetWidth;

    sliderRef.current.scrollBy({
      left: direction === "left" ? -cardWidth : cardWidth,
      behavior: "smooth",
    });
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-green-700">
        {t("home.team.loading")}
      </div>
    );
  }

  if (error) {
    return <div className="py-12 text-center text-red-600">{error}</div>;
  }

  return (
    <section className="pt-8 lg:pt-16 lg:pb-6 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Heading */}
        <div className="text-center mb-8 lg:mb-12">
          <h2 className="text-3xl sm:text-5xl font-bold text-green-900 mb-3">
            {t("home.team.title")}
          </h2>
          <p className="text-gray-700 max-w-xl mx-auto">
            {t("home.team.subtitle")}
          </p>
        </div>

        <div className="relative">

          {/* Desktop Arrows */}
          {teamMembers.length > 3 && (
            <>
              <button
                onClick={() => scroll("left")}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hidden lg:block"
              >
                <ChevronLeft className="w-6 h-6 text-green-900" />
              </button>

              <button
                onClick={() => scroll("right")}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hidden lg:block"
              >
                <ChevronRight className="w-6 h-6 text-green-900" />
              </button>
            </>
          )}

          {/* Mobile Arrows */}
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 lg:hidden"
          >
            <ChevronLeft className="w-6 h-6 text-green-900" />
          </button>

          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 lg:hidden"
          >
            <ChevronRight className="w-6 h-6 text-green-900" />
          </button>

          {/* Cards */}
          <motion.div
            ref={sliderRef}
            className={`
              flex gap-6 px-10
              overflow-x-auto overflow-y-hidden
              scroll-smooth snap-x snap-mandatory hide-scrollbar
              ${teamMembers.length <= 4 ? "lg:justify-center" : ""}
            `}
          >
            {teamMembers.map((member, idx) => {
              const name = getLangText(member.name, language);
              const designation = getLangText(member.designation, language);
              const description = getLangText(member.description, language);

              return (
                <div
                  key={member._id || idx}
                  className="snap-center flex-shrink-0 w-[85vw] sm:w-[300px] lg:w-[220px] bg-white rounded-2xl overflow-hidden"
                >
                  {/* Image */}
                  <div className="h-[260px] overflow-hidden">
                    {member.avatar || member.image ? (
                      <img
                        src={member.avatar || member.image}
                        alt={name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-green-100 flex items-center justify-center text-6xl font-bold text-green-700">
                        {name?.[0] || "?"}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 text-center">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {name}
                    </h3>

                    <p className="text-sm font-medium text-gray-600 mt-1">
                      {designation || "Team Member"}
                    </p>

                    {/* {description && (
                      <p className="text-gray-500 text-sm mt-3 line-clamp-3">
                        {description}
                      </p>
                    )} */}

                    {/* Social Icons */}
                    <div className="flex justify-center gap-5 mt-4">
                      {member.linkedin && (
                        <FaLinkedin className="text-blue-600 text-xl cursor-pointer hover:scale-110" />
                      )}
                      {member.twitter && (
                        <FaTwitter className="text-sky-500 text-xl cursor-pointer hover:scale-110" />
                      )}
                      {member.instagram && (
                        <FaInstagram className="text-pink-600 text-xl cursor-pointer hover:scale-110" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Hide Scrollbar */}
      <style>
        {`
        .hide-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}
      </style>
    </section>
  );
};

export default OurTeam;