import React from 'react';

const SatvicVerticals = () => {
  return (
    <div className="bg-linear-to-b from-white to-green-50 min-h-screen py-6 md:py-8 px-6">
      <div className='text-center md:mb-10 mb-6'>
      <h2 className="text-3xl md:text-5xl font-bold text-green-900 leading-tight">Satvic Verticals</h2>
      <p className="text-gray-700 text-lg md:w-2/3 mx-auto">The extensions of our health revolution</p>
      </div>
      <div className="flex justify-center gap-10 flex-wrap">
        <div className="w-80 rounded-2xl overflow-hidden shadow-lg bg-white relative">
          <img 
            src="i2.jpg" 
            alt="Satvic Yoga" 
            className="w-full h-96 object-cover"  
          />
          <div className="p-5 bg-linear-to-br from-gray-100 to-white text-left">
            <h3 className="text-2xl font-semibold text-gray-800 mb-2.5">Satvic Yoga</h3>
            <p className="text-base text-gray-600 leading-relaxed mb-5">
              Bringing ancient yoga wisdom to modern living,<br />through asanas, breathwork, chanting, and dhyana
            </p>
            <button className="cursor-pointer bg-tan hover:bg-tan-dark text-white px-6 py-3 rounded-full text-base font-medium transition-colors duration-300">
              Learn More
            </button>
          </div>
        </div>
        
        <div className="w-80 rounded-2xl overflow-hidden shadow-lg bg-white relative">
          <img 
            src="i1.jpg" 
            alt="Satvic Youth" 
            className="w-full h-96 object-cover" 
          />
          <div className="p-5 bg-linear-to-br from-gray-100 to-white text-left">
            <h3 className="text-2xl font-semibold text-gray-800 mb-2.5">Satvic Youth</h3>
            <p className="text-base text-gray-600 leading-relaxed mb-5">
              Crafting a healthier future for our youth,<br />one school at a time
            </p>
            <button className="cursor-pointer bg-tan hover:bg-tan-dark text-white px-6 py-3 rounded-full text-base font-medium transition-colors duration-300">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SatvicVerticals;