import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Clock, Activity, Search, Loader, AlertCircle } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";
import { slugifyTitle } from '../../utils/slug';
import { getText } from "../../utils/i18n";

const API_URL = import.meta.env.VITE_API_URL;

const RecipesPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("q") || "";

  const { t, language } = useLanguage();

  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState([]);

  // Safe multilingual text extractor
  const safeGetText = (field, lang = language, fallback = "") => {
    if (!field) return fallback;

    if (typeof field === "string") return field.trim();

    if (typeof field === "object" && field !== null) {
      const text = getText(field, lang);
      if (typeof text === "string") return text.trim();
    }

    return fallback;
  };

  // Fetch all recipes
  useEffect(() => {
    fetchRecipes();
  }, [language]);

  // Sync search from URL
  useEffect(() => {
    const q = searchParams.get("q") || "";
    setSearch(q);
  }, [searchParams]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_URL}/api/v1/site/recipes?lang=${language || 'en'}`);

      if (!res.ok) throw new Error(`Failed: ${res.statusText}`);

      const result = await res.json();
      const recipeList = result.success && Array.isArray(result.data) ? result.data : [];

      // Sort by newest first
      const sorted = [...recipeList].sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return 0;
      });

      setRecipes(sorted);

      // Extract unique categories
      const uniqueCatSet = new Set();
      sorted.forEach((r) => {
        if (r.category) {
          const catText = safeGetText(r.category, language, "Uncategorized");
          uniqueCatSet.add(catText);
        }
      });
      uniqueCatSet.add("Uncategorized");

      setCategories(Array.from(uniqueCatSet));
      setFilteredRecipes(sorted);

    } catch (err) {
      console.error("Fetch recipes error:", err);
      setError(err.message || "Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  // Filter recipes based on category and search
  useEffect(() => {
    let result = [...recipes];

    // Category filter
    if (selectedCategory !== "all") {
      result = result.filter((r) => 
        safeGetText(r.category, language, "Uncategorized") === selectedCategory
      );
    }

    // Search filter
    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter((recipe) => {
        return (
          safeGetText(recipe.title, language).toLowerCase().includes(term) ||
          safeGetText(recipe.subtitle, language).toLowerCase().includes(term) ||
          safeGetText(recipe.description, language).toLowerCase().includes(term)
        );
      });
    }

    setFilteredRecipes(result);
  }, [recipes, selectedCategory, search, language]);

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-12 h-12 text-green-700 animate-spin" />
        <p className="text-gray-600 text-sm ml-4">{t("home.loading") || "Loading..."}</p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4">
        <div>
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-xl font-semibold mb-2">{t("home.error") || "Something went wrong"}</p>
          <button
            onClick={fetchRecipes}
            className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-gray-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Natural NDS Recipes | Jivan Darshan | Healthy Raw & Plant Based Food</title>
        <meta
          name="description"
          content="Discover healthy raw food recipes, fresh fruit diet ideas, juice diet plans and plant based nutrition inspired by the New Diet System (NDS)."
        />
        <link rel="canonical" href={window.location.origin + "/recipes"} />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
            {t("home.recipes.title_home")}
          </h1>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto">
            {t("home.recipes.subtitle_home")}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-10 sticky top-0 z-10 bg-gray-50 pb-4 pt-2">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={t("home.search_placeholder") || "Search recipes..."}
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setSearch(value);
                setSearchParams(value.trim() ? { q: value } : {});
              }}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-green-600 focus:border-transparent outline-none bg-white shadow-sm"
            />
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 bg-white p-2 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === "all" ? "bg-green-800 text-white shadow" : "text-gray-700 hover:bg-green-50"
              }`}
            >
              All Categories
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  selectedCategory === cat ? "bg-green-800 text-white shadow" : "text-gray-700 hover:bg-green-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Recipes Grid */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-20 text-gray-500 text-lg">
            No recipes match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRecipes.map((recipe) => {
              const englishTitle = getText(recipe.title, "en", "Untitled Recipe");
              const slug = slugifyTitle(englishTitle);

              return (
                <div
                  key={recipe._id}
                  className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300 group flex flex-col cursor-pointer"
                  onClick={() => navigate(`/recipes/${slug}`, { state: { recipeId: recipe._id } })}
                >
                  {/* Image Section */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={`${API_URL}${recipe.img}`}
                      alt={safeGetText(recipe.title)}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {recipe.category && (
                      <div className="absolute top-4 left-4 bg-green-900/90 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
                        {safeGetText(recipe.category)}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5 lg:p-6 flex-1 flex flex-col">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-800 transition-colors line-clamp-2">
                      {safeGetText(recipe.title)}
                    </h3>

                    {recipe.subtitle && (
                      <p className="text-green-700 mb-4 text-lg font-medium">
                        {safeGetText(recipe.subtitle)}
                      </p>
                    )}

                    <p className="text-gray-600 mb-6 line-clamp-3 flex-grow">
                      {safeGetText(recipe.description)}
                    </p>

                    {/* Meta Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-auto">
                      {recipe.duration && (
                        <div className="flex items-center gap-2">
                          <Clock size={16} />
                          <span>{safeGetText(recipe.duration)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Activity size={16} />
                        <span>{safeGetText(recipe.difficulty, language, "Easy")}</span>
                      </div>
                    </div>

                    {/* View Details Button */}
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const titleText = safeGetText(recipe.title);
                          const slugForButton = slugifyTitle(titleText);
                          navigate(`/recipes/${slugForButton}`, { 
                            state: { recipeId: recipe._id } 
                          });
                        }}
                        className="w-full py-3 rounded-xl font-semibold bg-green-800 text-white hover:bg-green-900 transition shadow-md"
                      >
                        {t("home.books.view_details") || "View Details"}
                      </button>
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

export default RecipesPage;