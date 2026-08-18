import React from "react";
import { FaArrowUp } from "react-icons/fa";

const ScrollToTopButton = () => {
    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    return (
        <button
            onClick={scrollToTop}
            className="
                fixed bottom-2.5 right-2.5
                w-[48px] h-[48px]
                rounded-full
                bg-[#0C542C] text-white
                flex items-center justify-center
                cursor-pointer
                text-lg
                shadow-lg
                hover:bg-[#0a4726]
                transition W-12 H-12
                z-50
            ">
            <FaArrowUp />
        </button>
    );

};

export default ScrollToTopButton;
