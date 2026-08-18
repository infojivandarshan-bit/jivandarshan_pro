import React, { useState, useEffect } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { Clock, Activity, Globe, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext";
import { slugifyTitle } from "../../utils/slug";
import { getText } from "../../utils/i18n";

const API_URL = import.meta.env.VITE_API_URL;

const RecipeDetailPage = () => {
  const { slug } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();

  const recipeIdFromState = state?.recipeId;

  const [recipe, setRecipe] = useState(null);
  const [relatedRecipes, setRelatedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Safe multilingual text helper
  const safeGetText = (field, lang = language, fallback = "") => {
    return getText(field, lang, fallback);
  };

  useEffect(() => {
    loadRecipe();
  }, [slug, language]);

  const loadRecipe = async () => {
    try {
      setLoading(true);
      setError(null);

      let foundRecipe = null;

      // 1. Try direct ID from navigation state (fastest)
      if (recipeIdFromState) {
        const res = await fetch(`${API_URL}/api/v1/site/recipes/${recipeIdFromState}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) foundRecipe = json.data;
        }
      }

      // 2. If not found, search by slug in all recipes
      if (!foundRecipe) {
        const allRes = await fetch(`${API_URL}/api/v1/site/recipes?lang=${language || "en"}`);
        if (allRes.ok) {
          const allJson = await allRes.json();
          const allRecipes = allJson?.data || [];

          foundRecipe = allRecipes.find((r) => {
            // Match by URL (most reliable)
            if (r.url) {
              const urlSlug = r.url.split("/").pop();
              if (urlSlug === slug) return true;
            }
            // Match by generated slug from title
            const titleText = safeGetText(r.title, language, safeGetText(r.title, "en"));
            const generatedSlug = slugifyTitle(titleText);
            return generatedSlug === slug;
          });
        }
      }

      if (!foundRecipe) {
        setError("Recipe not found");
        return;
      }

      setRecipe(foundRecipe);

      // Load related recipes
      await loadRelatedRecipes(foundRecipe);
    } catch (err) {
      console.error(err);
      setError("Failed to load recipe");
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedRecipes = async (currentRecipe) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/site/recipes?lang=${language || "en"}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const related = json.data
          .filter(
            (r) =>
              r.category === currentRecipe.category &&
              r._id !== currentRecipe._id
          )
          .slice(0, 4);
        setRelatedRecipes(related);
      }
    } catch (err) {
      console.error("Failed to load related recipes", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-900 mx-auto mb-6"></div>
          <p className="text-gray-600">Loading delicious recipe...</p>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16">
        <div className="text-center max-w-lg">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Recipe Not Found</h1>
          <p className="text-gray-600 mb-8">{error || "The recipe you're looking for doesn't exist."}</p>
          <Link
            to="/recipes"
            className="inline-flex items-center gap-3 px-8 py-4 bg-green-900 text-white rounded-2xl font-bold hover:bg-green-800"
          >
            <ArrowLeft size={20} />
            Back to Recipes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 pt-8 pb-6">
        <Link to="/recipes" className="inline-flex items-center gap-2 text-green-900 hover:text-green-700 font-medium mb-6">
          <ArrowLeft size={20} />
          Back to Recipes
        </Link>

        {/* Hero Image */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={`${API_URL}${recipe.img}`}
              alt={safeGetText(recipe.title)}
              className="w-full h-[380px] md:h-[520px] object-cover"
              onError={(e) => (e.target.src = "/placeholder-recipe-large.jpg")}
            />
          </div>
        </motion.div>

        <div className="space-y-12">
          {/* Title & Subtitle */}
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-green-900 leading-tight">
              {safeGetText(recipe.title)}
            </h1>
            {recipe.subtitle && (
              <p className="text-xl text-green-700 mt-3">
                {safeGetText(recipe.subtitle)}
              </p>
            )}
          </div>

          <p className="text-gray-700 text-lg leading-relaxed">
            {safeGetText(recipe.description)}
          </p>

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-6 shadow border border-gray-100">
              <h3 className="text-xl font-bold text-green-900 mb-6">Quick Info</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <Clock size={24} className="text-green-900 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-semibold">{safeGetText(recipe.duration) || "—"}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Activity size={24} className="text-green-900 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Difficulty</p>
                    <p className="font-semibold capitalize">{safeGetText(recipe.difficulty) || "Easy"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Ingredients */}
            <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow border border-gray-100">
              <h3 className="text-2xl font-bold text-green-900 mb-6">Ingredients</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recipe.ingredients?.map((ing, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-green-900 font-bold mt-1">•</span>
                    <span>{safeGetText(ing)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Steps */}
          {recipe.steps?.length > 0 && (
            <div className="bg-white rounded-3xl p-6 shadow border border-gray-100">
              <h3 className="text-3xl font-bold text-green-900 mb-8 text-center">
                {t("home.recipes.how_to_make_it") || "How to Make It"}
              </h3>
              <ol className="space-y-8 max-w-4xl mx-auto">
                {recipe.steps.map((step, i) => (
                  <li key={i} className="flex gap-6">
                    <div className="shrink-0 w-9 h-9 bg-green-900 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow">
                      {i + 1}
                    </div>
                    <p className="text-lg text-gray-800 leading-relaxed pt-1">
                      {safeGetText(step)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Related Recipes */}
          {relatedRecipes.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-green-900 text-center mb-8">
                You may also like this
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedRecipes.map((r) => (
                  <Link
                    key={r._id}
                    to={r.url || `/recipes/${slugifyTitle(safeGetText(r.title))}`}
                    className="group block bg-white rounded-3xl overflow-hidden shadow hover:shadow-2xl transition-all"
                  >
                    <img
                      src={`${API_URL}${r.img}`}
                      alt={safeGetText(r.title)}
                      className="w-full h-56 object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="p-6">
                      <p className="text-sm text-green-700 mb-1">{safeGetText(r.category)}</p>
                      <h3 className="font-bold text-lg group-hover:text-green-900 transition-colors line-clamp-2">
                        {safeGetText(r.title)}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeDetailPage;