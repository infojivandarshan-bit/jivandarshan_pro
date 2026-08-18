// import React, { useState } from 'react';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

// const SuccessStories = () => {
//   const [currentSlide, setCurrentSlide] = useState(0);
  
//   const stories = [
//     {
//       image: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=400&h=400&fit=crop",
//       title: "Sleeplessness of 8 years, gone in 3 weeks",
//       date: "14 Oct, 2021",
//       readTime: "6 min read"
//     },
//     {
//       image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
//       title: "Severe eczema gone, new skin with glow on!",
//       date: "14 Oct, 2021",
//       readTime: "6 min read"
//     },
//     {
//       image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&h=400&fit=crop",
//       title: "How 50 year old Debjani lost 25 kilos in 8 months",
//       date: "08 Mar, 2021",
//       readTime: "7 min read"
//     },
//     {
//       image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
//       title: "60-year-old Sangeeta reverses her diabetes...",
//       date: "6 Mar, 2021",
//       readTime: "6 min read"
//     }
//   ];

//   const nextSlide = () => {
//     setCurrentSlide((prev) => (prev + 1) % Math.ceil(stories.length / 4));
//   };

//   const prevSlide = () => {
//     setCurrentSlide((prev) => (prev - 1 + Math.ceil(stories.length / 4)) % Math.ceil(stories.length / 4));
//   };

//   return (
//     <div className="min-h-screen bg-linear-to-b from-gray-100 to-gray-200 py-16 px-4">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="text-center mb-12">
//           <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
//             Stories of Success
//           </h1>
//           <p className="text-lg text-gray-600">
//             See how Satvic living has transformed lives
//           </p>
//         </div>

//         {/* Stories Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
//           {stories.map((story, index) => (
//             <div
//               key={index}
//               className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
//             >
//               <div className="relative h-64 overflow-hidden">
//                 <img
//                   src={story.image}
//                   alt={story.title}
//                   className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
//                 />
//               </div>
//               <div className="p-6">
//                 <h3 className="text-lg font-semibold text-gray-800 mb-4 min-h-[3rem]">
//                   {story.title}
//                 </h3>
//                 <div className="flex items-center text-sm text-gray-500 mb-4">
//                   <span>{story.date}</span>
//                   <span className="mx-2">|</span>
//                   <span>{story.readTime}</span>
//                 </div>
//                 <button className="text-amber-600 hover:text-amber-700 font-medium flex items-center group">
//                   Read more
//                   <ChevronRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Pagination Dots */}
//         <div className="flex justify-center items-center gap-2 mb-8">
//           <button
//             onClick={prevSlide}
//             className="p-2 rounded-full hover:bg-gray-300 transition-colors"
//           >
//             <ChevronLeft className="w-5 h-5 text-gray-600" />
//           </button>
          
//           {[0, 1, 2].map((dot) => (
//             <button
//               key={dot}
//               onClick={() => setCurrentSlide(dot)}
//               className={`w-3 h-3 rounded-full transition-all ${
//                 currentSlide === dot ? 'bg-amber-600 w-8' : 'bg-gray-400'
//               }`}
//             />
//           ))}
          
//           <button
//             onClick={nextSlide}
//             className="p-2 rounded-full hover:bg-gray-300 transition-colors"
//           >
//             <ChevronRight className="w-5 h-5 text-gray-600" />
//           </button>
//         </div>

//         {/* Read Stories Button */}
//         <div className="flex justify-center">
//           <button className="bg-amber-700 hover:bg-amber-800 text-white font-semibold py-4 px-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
//             Read Stories
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SuccessStories;