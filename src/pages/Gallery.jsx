import React, { useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { Image as ImageIcon, LayoutList, Columns2, Columns3, ChevronLeft, ChevronRight } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const Gallery = () => {
  const { language,t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(null);
  const [columns, setColumns] = useState(3);

  const getText = (field) => {
    if (!field) return "";
    if (typeof field === "object") return field[language] || field.en || field.hi || field.gu || "";
    return field;
  };

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/site/gallery?status=active`);
        const data = await res.json();
        if (data?.success) setItems(data.data || []);
      } catch (err) {
        console.error("Gallery fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  return (
    <section className="min-h-screen bg-gray-50 pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.4em] text-gray-400 font-bold">{t("gallery.badge") || "Gallery"} </p>
          <h1 className="text-3xl sm:text-4xl font-black text-green-900 mt-3">{t("gallery.title") || "Moments & Memories"}</h1>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
            {t("gallery.subtitle") || "A curated collection of our events, workshops, and community moments."}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-8">
          {[
            { count: 1, label: "List", Icon: LayoutList },
            { count: 2, label: "2 Columns", Icon: Columns2 },
            { count: 3, label: "3 Columns", Icon: Columns3 },
          ].map(({ count, label, Icon }) => (
            <button
              key={count}
              type="button"
              onClick={() => setColumns(count)}
              aria-label={label}
              title={label}
              className={`h-11 w-11 rounded-2xl border flex items-center justify-center transition ${
                columns === count
                  ? "bg-green-900 text-white border-green-900"
                  : "bg-white text-gray-600 border-gray-200 hover:border-green-300"
              }`}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm animate-pulse">
                <div className="h-60 rounded-2xl bg-gray-100" />
                <div className="h-4 bg-gray-100 rounded mt-4" />
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <div
            className={`grid gap-6 ${
              columns === 1
                ? "grid-cols-1"
                : columns === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {items.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setActiveIndex(items.findIndex((i) => i._id === item._id))}
                className="group bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-left"
              >
                <div className="h-60 bg-gray-100 overflow-hidden">
                  {item.image ? (
                    <img
                      src={`${API_URL}${item.image}`}
                      alt={getText(item.title) || "Gallery"}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ImageIcon size={32} />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {getText(item.title) || t("gallery.itemFallback") || "Gallery Item"}
                  </h3>
                  {getText(item.description) && (
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {getText(item.description)}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ImageIcon size={40} className="text-gray-200" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t("gallery.emptyTitle") || "No gallery items yet"}</h2>
            <p className="text-gray-400 font-medium max-w-sm mx-auto">
              {t("gallery.emptyDesc") || "Please check back soon for new moments."}
            </p>
          </div>
        )}
      </div>

      {activeIndex !== null && items[activeIndex] && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setActiveIndex(null)}
        >
          {(() => {
            const activeItem = items[activeIndex];
            const prevIndex = activeIndex - 1;
            const nextIndex = activeIndex + 1;
            const hasPrev = prevIndex >= 0;
            const hasNext = nextIndex < items.length;
            return (
          <div
            className="max-w-5xl w-full bg-white rounded-[2rem] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-gray-400 font-bold">
                  {t("gallery.badge") || "Gallery"}
                </p>
                <h3 className="text-xl font-black text-gray-900">
                  {getText(activeItem.title) || t("gallery.itemFallback") || "Gallery Item"}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => hasPrev && setActiveIndex(prevIndex)}
                  disabled={!hasPrev}
                  className={`h-10 w-10 rounded-full border flex items-center justify-center transition ${
                    hasPrev
                      ? "border-gray-200 text-gray-700 hover:bg-gray-50"
                      : "border-gray-100 text-gray-300 cursor-not-allowed"
                  }`}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => hasNext && setActiveIndex(nextIndex)}
                  disabled={!hasNext}
                  className={`h-10 w-10 rounded-full border flex items-center justify-center transition ${
                    hasNext
                      ? "border-gray-200 text-gray-700 hover:bg-gray-50"
                      : "border-gray-100 text-gray-300 cursor-not-allowed"
                  }`}
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-600"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="bg-gray-100 flex items-center justify-center p-4">
              <img
                src={`${API_URL}${activeItem.image}`}
                alt={getText(activeItem.title) || "Gallery"}
                className="w-full max-h-[70vh] object-contain"
              />
            </div>
            {getText(activeItem.description) && (
              <div className="px-6 py-4 text-sm text-gray-600">
                {getText(activeItem.description)}
              </div>
            )}
          </div>
            );
          })()}
        </div>
      )}
    </section>
  );
};

export default Gallery;
