import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader, AlertCircle, CalendarDays, Clock } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { Helmet } from "react-helmet-async";
import { useLanguage } from "../../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL;

const WorkshopsPage = () => {
  const navigate = useNavigate();
  const { cart, addToCart, removeFromCart } = useCart();
  const { t, language } = useLanguage();

  const [workshops, setWorkshops] = useState([]);
  const [filteredWorkshops, setFilteredWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Filters
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [categories, setCategories] = useState([]);

  // Fetch Workshops (Future API)
  useEffect(() => {
    fetchWorkshops();
  }, []);

  const fetchWorkshops = async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Jab aapka Workshop API ready ho jayega to yeh line uncomment kar dena
      // const res = await fetch(`${API_URL}/api/v1/site/workshops?lang=${language}`);
      
      // Abhi ke liye dummy data ya empty array
      // const data = await res.json();
      // const workshopList = Array.isArray(data) ? data : data.data || [];

      const workshopList = [];   // ← Abhi empty rakha hai kyunki API nahi bana

      // Sort by startDate (newest first)
      const sorted = workshopList.sort((a, b) => 
        new Date(b.startDate) - new Date(a.startDate)
      );

      setWorkshops(sorted);

      // Extract unique categories
      const uniqueCatMap = new Map();
      sorted.forEach((workshop) => {
        const cat = workshop.category;
        if (cat?._id && cat?.name && !uniqueCatMap.has(cat._id)) {
          uniqueCatMap.set(cat._id, cat);
        }
      });

      setCategories(Array.from(uniqueCatMap.values()));
      setFilteredWorkshops(sorted);

    } catch (err) {
      console.error("Failed to fetch workshops:", err);
      setError("Failed to load workshops. Please try again later.");
      setWorkshops([]);
      setFilteredWorkshops([]);
    } finally {
      setLoading(false);
    }
  };

  // Combined Filtering
  useEffect(() => {
    let result = [...workshops];

    // Category Filter
    if (selectedCategoryId !== "all") {
      result = result.filter((w) => w.category?._id === selectedCategoryId);
    }

    // Status Filter (Upcoming / Ongoing / Past)
    if (selectedStatus !== "all") {
      const now = new Date();
      result = result.filter((w) => {
        const start = new Date(w.startDate);
        const end = w.endDate ? new Date(w.endDate) : start;

        if (selectedStatus === "upcoming") return start > now;
        if (selectedStatus === "ongoing") return start <= now && end > now;
        if (selectedStatus === "past") return end < now;
        return true;
      });
    }

    // Search Filter
    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter((w) =>
        w.title?.toLowerCase().includes(term) ||
        w.description?.toLowerCase().includes(term) ||
        w.category?.name?.toLowerCase().includes(term)
      );
    }

    setFilteredWorkshops(result);
  }, [workshops, selectedCategoryId, selectedStatus, search]);

  const isInCart = (id) => cart.some((item) => item.id === id);

  const toggleCart = (workshop) => {
    const inCart = isInCart(workshop._id);
    if (inCart) {
      removeFromCart(workshop._id);
    } else {
      addToCart({
        id: workshop._id,
        title: workshop.title,
        price: workshop.discountedPrice || workshop.price || 0,
        image: workshop.thumbnail ? `${API_URL}${workshop.thumbnail}` : "/placeholder-course.jpg",
        type: "workshop",
        startDate: workshop.startDate,
        duration: workshop.duration,
        slug: workshop.slug,
      });
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader className="w-12 h-12 text-green-700 animate-spin" />
      </div>
    );
  }

  return (
    <section className="bg-gray-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Health Workshops & Courses - Jivan Darshan</title>
        <meta 
          name="description" 
          content="Join transformative health workshops and wellness courses at Jivan Darshan." 
        />
        <link rel="canonical" href={window.location.origin + "/workshops"} />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 lg:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-green-900 mb-3">
            Transformative Workshops & Courses
          </h1>
          <p className="text-gray-600 text-base lg:text-lg max-w-3xl mx-auto">
            Join our expert-led sessions designed to help you master the Satvic lifestyle.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 sticky top-0 z-10 bg-gray-50 pb-4 pt-2">
          {/* Search */}
          <div className="md:w-1/2 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search workshops..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-900/20 focus:outline-none bg-white"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-gray-200">
            <button
              onClick={() => setSelectedCategoryId("all")}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                selectedCategoryId === "all"
                  ? "bg-green-900 text-white"
                  : "text-gray-700 hover:bg-green-50"
              }`}
            >
              All Categories
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCategoryId(cat._id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selectedCategoryId === cat._id
                    ? "bg-green-900 text-white"
                    : "text-gray-700 hover:bg-green-50"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* No Workshops Found */}
        {filteredWorkshops.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Workshops Found</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              We are currently working on exciting new workshops.<br />
              Please check back soon or explore our other programs.
            </p>
            <button
              onClick={() => navigate("/")}
              className="mt-6 px-8 py-3 bg-green-900 text-white rounded-xl hover:bg-green-800 transition-all"
            >
              Go to Home
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWorkshops.map((workshop) => {
              const inCart = isInCart(workshop._id);

              return (
                <div
                  key={workshop._id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300 group flex flex-col cursor-pointer"
                  onClick={() => navigate(`/workshops/${workshop.slug || workshop._id}`)}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={`${API_URL}${workshop.thumbnail || "/placeholder-course.jpg"}`}
                      alt={workshop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {workshop.category?.name && (
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-1 rounded-full text-xs font-bold text-green-900">
                        {workshop.category.name}
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4 line-clamp-2 group-hover:text-green-900">
                      {workshop.title}
                    </h3>

                    <p className="text-gray-600 mb-6 line-clamp-3 flex-grow">
                      {workshop.description}
                    </p>

                    <div className="mt-auto pt-6 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-xl text-green-900">
                          {Number(workshop.discountedPrice ?? workshop.price ?? 0) === 0 ? (
                            "As per consultation"
                          ) : (
                            `₹${Number(workshop.discountedPrice || workshop.price).toLocaleString("en-IN")}`
                          )}
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/workshops/${workshop.slug || workshop._id}`);
                          }}
                          className="px-6 py-2.5 bg-green-900 text-white text-sm font-medium rounded-xl hover:bg-green-800 transition-all"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default WorkshopsPage;