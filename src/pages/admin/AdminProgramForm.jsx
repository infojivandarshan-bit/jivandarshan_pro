import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import programApi from "../../services/programApi";
import {
  Save,
  ArrowLeft,
  BookOpen,
  FileText,
  DollarSign,
  StickyNote,
  Plus,
  X,
  Languages,
} from "lucide-react";
import PricingMatrixEditor from "../../components/admin/PricingMatrixEditor";

const STAY_TYPES = [
  { value: "Up / Down", label: "Up / Down" },
  { value: "FAMILY_ROOM", label: "Family Room" },
  { value: "DELUXE", label: "Deluxe" },
];

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "HI" },
  { code: "gu", label: "ગુજરાતી", short: "GU" },
];

const AdminProgramForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [activeLang, setActiveLang] = useState("en");

  const [formData, setFormData] = useState({
    name: { en: "", hi: "", gu: "" },
    code: "",
    description: { en: "", hi: "", gu: "" },
    philosophy: { en: "", hi: "", gu: "" },
    thumbnail: "",
    isActive: true,
    curriculum: {
      overview: { en: "", hi: "", gu: "" },
      inclusions: {
        diet: [],       
        reports: [],
        therapies: [],
        consultationMinutesPerDay: 0,
      },
      exclusions: [],   
      outcomes: [],     
    },
    pricingOptions: [], 
    notes: [],          
    seoTitle: { en: "", hi: "", gu: "" },
    seoDescription: { en: "", hi: "", gu: "" },
  });

  const [tempInputs, setTempInputs] = useState({
    diet: "",
    report: "",
    therapy: "",
    exclusion: "",
    outcome: "",
    note: "",
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");

  useEffect(() => {
    if (isEditMode) {
      fetchProgram();
    }
  }, [id]);

  const fetchProgram = async () => {
    setLoading(true);
    try {
      const res = await programApi.getProgramById(id, activeLang);
      const data = res.data;

      const isIndexedStringObject = (val) => {
        if (!val || typeof val !== "object" || Array.isArray(val)) return false;
        const keys = Object.keys(val);
        return keys.length > 0 && keys.every((key) => /^\d+$/.test(key));
      };

      const indexedStringToText = (val) =>
        Object.keys(val)
          .sort((a, b) => Number(a) - Number(b))
          .map((key) => val[key] ?? "")
          .join("");

      const normalizeLangObject = (val) => {
        if (!val) return { en: "", hi: "", gu: "" };

        if (typeof val === "string") {
          return { en: val, hi: "", gu: "" };
        }

        if (Array.isArray(val)) {
          const fromEntries = Object.fromEntries(
            val.filter((item) => Array.isArray(item) && item.length === 2)
          );
          return { en: "", hi: "", gu: "", ...fromEntries };
        }

        if (typeof val === "object") {
          if (isIndexedStringObject(val)) {
            return { en: indexedStringToText(val), hi: "", gu: "" };
          }

          const supported = {
            en: val.en || "",
            hi: val.hi || "",
            gu: val.gu || "",
          };

          if (supported.en || supported.hi || supported.gu) {
            return supported;
          }
        }

        return { en: "", hi: "", gu: "" };
      };

      const ensureMultiLang = (val) => normalizeLangObject(val);

      const ensureMultiLangArray = (arr = []) =>
        (arr || []).map((item) => normalizeLangObject(item));

      const fixedPricing = (data.pricingOptions || []).map((opt) => ({
        ...opt,
        label: ensureMultiLang(opt.label),
      }));

      setFormData({
        name: ensureMultiLang(data.name),
        code: data.code || "",
        description: ensureMultiLang(data.description),
        philosophy: ensureMultiLang(data.philosophy),
        thumbnail: data.thumbnail || "",
        isActive: data.isActive ?? true,
        curriculum: {
          overview: ensureMultiLang(data.curriculum?.overview),
          inclusions: {
            diet: ensureMultiLangArray(data.curriculum?.inclusions?.diet),
            reports: ensureMultiLangArray(data.curriculum?.inclusions?.reports),
            therapies: ensureMultiLangArray(data.curriculum?.inclusions?.therapies),
            consultationMinutesPerDay: data.curriculum?.inclusions?.consultationMinutesPerDay ?? 0,
          },
          exclusions: ensureMultiLangArray(data.curriculum?.exclusions),
          outcomes: ensureMultiLangArray(data.curriculum?.outcomes),
        },
        pricingOptions:fixedPricing,
        notes: ensureMultiLangArray(data.notes),
        seoTitle: ensureMultiLang(data.seoTitle),
        seoDescription: ensureMultiLang(data.seoDescription),
      });

      if (data.thumbnail) {
        setThumbnailPreview(`${import.meta.env.VITE_API_URL}${data.thumbnail}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load program");
      navigate("/admin/programs");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fd = new FormData();

      if (thumbnailFile) {
        fd.append("programThumbnail", thumbnailFile);
      } else if (formData.thumbnail) {
        fd.append("thumbnail", formData.thumbnail);
      }

      // Top-level multilingual
      ["name", "description", "philosophy", "seoTitle", "seoDescription"].forEach((f) => {
        LANGUAGES.forEach(({ code }) => {
          const v = formData[f][code]?.trim();
          if (v) fd.append(`${f}[${code}]`, v);
        });
      });

      // curriculum.overview
    //   LANGUAGES.forEach(({ code }) => {
    //     const v = formData.curriculum.overview[code]?.trim();
    //     if (v) fd.append(`curriculum[overview][${code}]`, v);
    //   });

    fd.append("curriculum", JSON.stringify(formData.curriculum));

      fd.append("code", formData.code.trim());
      fd.append("isActive", formData.isActive);

      // curriculum rest (arrays now contain objects)
    //   fd.append(
    //     "curriculum",
    //     JSON.stringify({
    //       ...formData.curriculum,
    //     //   overview: undefined,
    //     })
    //   );

      // pricingOptions & notes → sent as JSON (contains multilingual objects)
      fd.append(
        "pricingOptions",
        JSON.stringify(
          formData.pricingOptions.map((opt) => {
            const clean = { ...opt };
            if (clean._id?.startsWith("temp_")) delete clean._id;
            return clean;
          })
        )
      );
      fd.append("notes", JSON.stringify(formData.notes));

      if (isEditMode) {
        await programApi.updateProgram(id, fd);
        alert("Program updated!");
      } else {
        await programApi.createProgram(fd);
        alert("Program created!");
      }

      navigate("/admin/programs");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  //  Handle change for multilingual text fields
  // ─────────────────────────────────────────────
  const handleMultiLangChange = (path, lang, value) => {
    setFormData((prev) => {
      const newData = structuredClone(prev); // deep copy
      const parts = path.split(".");

      let target = newData;
      for (let i = 0; i < parts.length - 1; i++) {
        target = target[parts[i]];
      }
      const lastKey = parts[parts.length - 1];

      if (!target[lastKey]) target[lastKey] = {};
      target[lastKey][lang] = value;

      return newData;
    });
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleInclusionNumberChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      curriculum: {
        ...prev.curriculum,
        inclusions: {
          ...prev.curriculum.inclusions,
          consultationMinutesPerDay: parseInt(value) || 0,
        },
      },
    }));
  };

  // ─────────────────────────────────────────────
//  ADD / UPDATE / REMOVE Handlers (replace old ones)
// ─────────────────────────────────────────────

const addMultiLangArrayItem = (path) => {
  const tempKey = path.split(".").pop();
  const value = tempInputs[tempKey]?.trim();
  if (!value) return;

  setFormData((prev) => {
    const newData = structuredClone(prev);
    const parts = path.split(".");
    let target = newData;
    for (const p of parts) target = target[p];

    target.push({ [activeLang]: value });   // only current language (others stay empty)

    return newData;
  });

  setTempInputs((prev) => ({ ...prev, [tempKey]: "" }));
};

const updateMultiLangArrayItem = (path, index, lang, value) => {
  setFormData((prev) => {
    const newData = structuredClone(prev);
    const parts = path.split(".");
    let target = newData;
    for (const p of parts) target = target[p];

    if (!target[index]) target[index] = {};
    target[index][lang] = value?.trim() || undefined;

    // Auto-remove completely empty item
    if (Object.keys(target[index]).length === 0) {
      target.splice(index, 1);
    }

    return newData;
  });
};

const removeArrayItem = (path, index) => {
  setFormData((prev) => {
    const newData = structuredClone(prev);
    const parts = path.split(".");
    let target = newData;
    for (const p of parts) target = target[p];
    target.splice(index, 1);
    return newData;
  });
};

// Small reusable language tab button
const LangTab = ({ lang }) => (
  <button
    type="button"
    onClick={() => setActiveLang(lang.code)}
    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
      activeLang === lang.code
        ? "bg-indigo-600 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
    }`}
  >
    {lang.short}
  </button>
);

// ─────────────────────────────────────────────
//  MULTI-LANG ARRAY FIELD (NEW CLEAN VERSION)
// ─────────────────────────────────────────────

const MultiLangArrayField = ({ label, path, items }) => {
  const tempKey = path.split(".").pop();

  return (
    <div className="space-y-3">
      {/* Label + Language Tabs */}
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
          {label}
        </label>
        <div className="flex gap-2">
          {LANGUAGES.map((l) => (
            <LangTab key={l.code} lang={l} />
          ))}
        </div>
      </div>

      {/* Add new item */}
      <div className="flex gap-2">
        <input
          type="text"
          className="flex-1 px-5 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
          value={tempInputs[tempKey] || ""}
          onChange={(e) => setTempInputs((p) => ({ ...p, [tempKey]: e.target.value }))}
          placeholder={`Add in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addMultiLangArrayItem(path);
            }
          }}
        />
        <button
          type="button"
          onClick={() => addMultiLangArrayItem(path)}
          className="px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* List of items */}
      {items?.length > 0 && (
        <div className="space-y-3 mt-4">
          {items.map((item, idx) => {
            const currentValue = item?.[activeLang] || "";

            return (
              <div
                key={`${path}-${idx}`}   
                className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col gap-3"
              >
                {/* Header with current text + badges */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="font-semibold text-gray-800 text-base">
                      {currentValue || (
                        <span className="text-gray-400 italic">
                          No {LANGUAGES.find((l) => l.code === activeLang)?.label} text yet
                        </span>
                      )}
                    </span>

                    {/* Language badges */}
                    <div className="flex gap-1">
                      {LANGUAGES.map((lang) => (
                        <span
                          key={lang.code}
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            item?.[lang.code]
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-200 text-gray-500"
                          }`}
                        >
                          {lang.short}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeArrayItem(path, idx)}
                    className="text-red-600 hover:bg-red-50 p-1.5 rounded transition"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Edit input - now clean controlled input */}
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white rounded-xl border border-gray-300 focus:border-indigo-400 outline-none text-sm font-medium"
                  value={currentValue}
                  onChange={(e) =>
                    updateMultiLangArrayItem(path, idx, activeLang, e.target.value)
                  }
                  placeholder={`Edit in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/admin/programs")}
            className="p-3 bg-white border rounded-xl hover:bg-gray-50"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEditMode ? "Edit Program" : "Create New Program"}
            </h1>
            <p className="text-gray-600 mt-1">
              {isEditMode ? "Update existing program" : "Add a new wellness program"}
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold shadow hover:bg-gray-800 disabled:opacity-60 transition"
        >
          <Save size={18} />
          {loading ? "Saving..." : isEditMode ? "Update" : "Create"}
        </button>
      </div>

      <form className="space-y-8">
        {/* ─── BASIC INFO ──────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border shadow-sm p-8">
         <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <BookOpen className="text-indigo-600" size={24} />
            </div>
            <h2 className="text-xl font-black text-gray-900">Basic Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Program Name */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                  Program Name *
                </label>
                <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
              </div>
              <input
                type="text"
                required
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                value={formData.name[activeLang] || ""}
               onChange={(e) => handleMultiLangChange("name", activeLang, e.target.value)}
                placeholder={`Program name in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
              />
            </div>

            {/* Code */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Program Code *</label>
              <input
                type="text"
                required
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all uppercase"
                value={formData.code}
                onChange={(e) => handleInputChange("code", e.target.value.toUpperCase())}
                placeholder="e.g., NDS_RESIDENTIAL"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description *</label>
                <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
              </div>
              <textarea
                required
                rows="4"
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
                value={formData.description[activeLang] || ""}
                onChange={(e) => handleMultiLangChange("description", activeLang, e.target.value)}
                placeholder={`Description in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
              />
            </div>

            {/* Philosophy */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Philosophy (Optional)</label>
                <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
              </div>
              <textarea
                rows="3"
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
                value={formData.philosophy[activeLang] || ""}
                onChange={(e) => handleMultiLangChange("philosophy", activeLang, e.target.value)}
                placeholder={`Philosophy in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
              />
            </div>

            {/* Thumbnail */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail Image (Optional)</label>
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/*"
                  className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setThumbnailFile(file);
                      const reader = new FileReader();
                      reader.onloadend = () => setThumbnailPreview(reader.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {thumbnailPreview && (
                  <div className="relative inline-block">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-64 h-40 object-cover rounded-xl border-2 border-gray-200 shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailFile(null);
                        setThumbnailPreview("");
                        setFormData((prev) => ({ ...prev, thumbnail: "" }));
                      }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-all shadow-lg"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Active */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => handleInputChange("isActive", e.target.checked)}
                className="w-5 h-5 rounded border-gray-300"
              />
              <label htmlFor="isActive" className="font-bold text-gray-700">Program is Active</label>
            </div>
          </div>
        </div>

        </section>
        
        {/* ─── SEO INFO ────────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Languages className="text-blue-600" size={24} />
            </div>
            <h2 className="text-xl font-black text-gray-900">SEO Information</h2>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* SEO Title */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                  SEO Title
                </label>
                <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
              </div>
              <input
                type="text"
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                value={formData.seoTitle[activeLang] || ""}
                onChange={(e) => handleMultiLangChange("seoTitle", activeLang, e.target.value)}
                placeholder={`SEO Title in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
              />
            </div>

            {/* SEO Description */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                  SEO Description
                </label>
                <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
              </div>
              <textarea
                rows="3"
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
                value={formData.seoDescription[activeLang] || ""}
                onChange={(e) => handleMultiLangChange("seoDescription", activeLang, e.target.value)}
                placeholder={`SEO Description in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
              />
            </div>
          </div>
        </section>

        {/* ─── CURRICULUM ──────────────────────────────────────── */}
        <section className="bg-white rounded-2xl border shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FileText className="text-green-600" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Curriculum</h2>
          </div>

          <div className="space-y-8">
            {/* Overview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-gray-700">Overview *</label>
                <div className="flex gap-2">{LANGUAGES.map((l) => <LangTab key={l.code} lang={l} />)}</div>
              </div>
              <textarea
                required
                rows={5}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-indigo-400 outline-none resize-y"
                value={formData.curriculum.overview[activeLang] || ""}
                onChange={(e) => handleMultiLangChange("curriculum.overview", activeLang, e.target.value)}
                placeholder={`Write overview in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
              />
            </div>

            {/* Inclusions – now multilingual arrays */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <MultiLangArrayField
                label="Diet Inclusions"
                path="curriculum.inclusions.diet"
                items={formData.curriculum.inclusions.diet}
              />

              <MultiLangArrayField  
                label="Reports Included"
                path="curriculum.inclusions.reports"
                items={formData.curriculum.inclusions.reports}
              />

              <div className="lg:col-span-2">
                <MultiLangArrayField
                  label="Therapies"
                  path="curriculum.inclusions.therapies"
                  items={formData.curriculum.inclusions.therapies}
                />
              </div>

              {/* Consultation minutes – number – no language */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Consultation Minutes / Day</label>
                <input
                  type="number"
                  min="0"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-indigo-400 outline-none"
                  value={formData.curriculum.inclusions.consultationMinutesPerDay || 0}
                  onChange={(e) => handleInclusionNumberChange(e.target.value)}
                />
              </div>
            </div>

            <MultiLangArrayField
              label="Exclusions"
              path="curriculum.exclusions"
              items={formData.curriculum.exclusions}
            />

            <MultiLangArrayField
              label="Expected Outcomes"
              path="curriculum.outcomes"
              items={formData.curriculum.outcomes}
            />
          </div>
        </section>

        {/* Pricing Options – label should be multilingual inside PricingMatrixEditor */}
        <section className="bg-white rounded-2xl border shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <DollarSign className="text-amber-600" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Pricing Options</h2>
          </div>

          <PricingMatrixEditor
            pricingOptions={formData.pricingOptions}
            onChange={(updated) => setFormData((p) => ({ ...p, pricingOptions: updated }))}
            stayTypes={STAY_TYPES}
            activeLang={activeLang}           // ← pass active language
            languages={LANGUAGES}             // ← pass all languages
          />
        </section>

        {/* Notes – now multilingual */}
        <section className="bg-white rounded-2xl border shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <StickyNote className="text-purple-600" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Additional Notes</h2>
          </div>

          <MultiLangArrayField
            label="Notes"
            path="notes"
            items={formData.notes}
          />
        </section>
      </form>
    </div>
  );
};

export default AdminProgramForm;




// import React, { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import programApi from "../../services/programApi";
// import {
//   Save,
//   ArrowLeft,
//   BookOpen,
//   FileText,
//   DollarSign,
//   StickyNote,
//   Plus,
//   X,
//   Languages,
// } from "lucide-react";
// import PricingMatrixEditor from "../../components/admin/PricingMatrixEditor";

// const STAY_TYPES = [
//   { value: "Up / Down", label: "Up / Down" },
//   { value: "FAMILY_ROOM", label: "Family Room" },
//   { value: "DELUXE", label: "Deluxe" },
// ];

// const LANGUAGES = [
//   { code: "en", label: "English", short: "EN" },
//   { code: "hi", label: "हिन्दी", short: "HI" },
//   { code: "gu", label: "ગુજરાતી", short: "GU" },
// ];

// const AdminProgramForm = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const isEditMode = Boolean(id);

//   const [loading, setLoading] = useState(false);
//   const [activeLang, setActiveLang] = useState("en");

//   const [formData, setFormData] = useState({
//     name: { en: "", hi: "", gu: "" },
//     code: "",
//     description: { en: "", hi: "", gu: "" },
//     philosophy: { en: "", hi: "", gu: "" },
//     thumbnail: "",
//     isActive: true,
//     curriculum: {
//       overview: { en: "", hi: "", gu: "" },
//       inclusions: {
//         diet: [],       
//         reports: [],
//         therapies: [],
//         consultationMinutesPerDay: 0,
//       },
//       exclusions: [],   
//       outcomes: [],     
//     },
//     pricingOptions: [], 
//     notes: [],          
//   });

//   const [tempInputs, setTempInputs] = useState({
//     diet: "",
//     report: "",
//     therapy: "",
//     exclusion: "",
//     outcome: "",
//     note: "",
//   });

//   const [thumbnailFile, setThumbnailFile] = useState(null);
//   const [thumbnailPreview, setThumbnailPreview] = useState("");

//   useEffect(() => {
//     if (isEditMode) {
//       fetchProgram();
//     }
//   }, [id]);

//   const fetchProgram = async () => {
//     setLoading(true);
//     try {
//       const res = await programApi.getProgramById(id, activeLang);
//       const data = res.data;

//       const isIndexedStringObject = (val) => {
//         if (!val || typeof val !== "object" || Array.isArray(val)) return false;
//         const keys = Object.keys(val);
//         return keys.length > 0 && keys.every((key) => /^\d+$/.test(key));
//       };

//       const indexedStringToText = (val) =>
//         Object.keys(val)
//           .sort((a, b) => Number(a) - Number(b))
//           .map((key) => val[key] ?? "")
//           .join("");

//       const normalizeLangObject = (val) => {
//         if (!val) return { en: "", hi: "", gu: "" };

//         if (typeof val === "string") {
//           return { en: val, hi: "", gu: "" };
//         }

//         if (Array.isArray(val)) {
//           const fromEntries = Object.fromEntries(
//             val.filter((item) => Array.isArray(item) && item.length === 2)
//           );
//           return { en: "", hi: "", gu: "", ...fromEntries };
//         }

//         if (typeof val === "object") {
//           if (isIndexedStringObject(val)) {
//             return { en: indexedStringToText(val), hi: "", gu: "" };
//           }

//           const supported = {
//             en: val.en || "",
//             hi: val.hi || "",
//             gu: val.gu || "",
//           };

//           if (supported.en || supported.hi || supported.gu) {
//             return supported;
//           }
//         }

//         return { en: "", hi: "", gu: "" };
//       };

//       const ensureMultiLang = (val) => normalizeLangObject(val);

//       const ensureMultiLangArray = (arr = []) =>
//         (arr || []).map((item) => normalizeLangObject(item));

//       const fixedPricing = (data.pricingOptions || []).map((opt) => ({
//         ...opt,
//         label: ensureMultiLang(opt.label),
//       }));

//       setFormData({
//         name: ensureMultiLang(data.name),
//         code: data.code || "",
//         description: ensureMultiLang(data.description),
//         philosophy: ensureMultiLang(data.philosophy),
//         thumbnail: data.thumbnail || "",
//         isActive: data.isActive ?? true,
//         curriculum: {
//           overview: ensureMultiLang(data.curriculum?.overview),
//           inclusions: {
//             diet: ensureMultiLangArray(data.curriculum?.inclusions?.diet),
//             reports: ensureMultiLangArray(data.curriculum?.inclusions?.reports),
//             therapies: ensureMultiLangArray(data.curriculum?.inclusions?.therapies),
//             consultationMinutesPerDay: data.curriculum?.inclusions?.consultationMinutesPerDay ?? 0,
//           },
//           exclusions: ensureMultiLangArray(data.curriculum?.exclusions),
//           outcomes: ensureMultiLangArray(data.curriculum?.outcomes),
//         },
//         pricingOptions:fixedPricing,
//         notes: ensureMultiLangArray(data.notes),
//       });

//       if (data.thumbnail) {
//         setThumbnailPreview(`${import.meta.env.VITE_API_URL}${data.thumbnail}`);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Failed to load program");
//       navigate("/admin/programs");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const fd = new FormData();

//       if (thumbnailFile) {
//         fd.append("programThumbnail", thumbnailFile);
//       } else if (formData.thumbnail) {
//         fd.append("thumbnail", formData.thumbnail);
//       }

//       // Top-level multilingual
//       ["name", "description", "philosophy"].forEach((f) => {
//         LANGUAGES.forEach(({ code }) => {
//           const v = formData[f][code]?.trim();
//           if (v) fd.append(`${f}[${code}]`, v);
//         });
//       });

//       // curriculum.overview
//     //   LANGUAGES.forEach(({ code }) => {
//     //     const v = formData.curriculum.overview[code]?.trim();
//     //     if (v) fd.append(`curriculum[overview][${code}]`, v);
//     //   });

//     fd.append("curriculum", JSON.stringify(formData.curriculum));

//       fd.append("code", formData.code.trim());
//       fd.append("isActive", formData.isActive);

//       // curriculum rest (arrays now contain objects)
//     //   fd.append(
//     //     "curriculum",
//     //     JSON.stringify({
//     //       ...formData.curriculum,
//     //     //   overview: undefined,
//     //     })
//     //   );

//       // pricingOptions & notes → sent as JSON (contains multilingual objects)
//       fd.append(
//         "pricingOptions",
//         JSON.stringify(
//           formData.pricingOptions.map((opt) => {
//             const clean = { ...opt };
//             if (clean._id?.startsWith("temp_")) delete clean._id;
//             return clean;
//           })
//         )
//       );
//       fd.append("notes", JSON.stringify(formData.notes));

//       if (isEditMode) {
//         await programApi.updateProgram(id, fd);
//         alert("Program updated!");
//       } else {
//         await programApi.createProgram(fd);
//         alert("Program created!");
//       }

//       navigate("/admin/programs");
//     } catch (err) {
//       console.error(err);
//       alert(err.response?.data?.message || "Save failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─────────────────────────────────────────────
//   //  Handle change for multilingual text fields
//   // ─────────────────────────────────────────────
//   const handleMultiLangChange = (path, lang, value) => {
//     setFormData((prev) => {
//       const newData = structuredClone(prev); // deep copy
//       const parts = path.split(".");

//       let target = newData;
//       for (let i = 0; i < parts.length - 1; i++) {
//         target = target[parts[i]];
//       }
//       const lastKey = parts[parts.length - 1];

//       if (!target[lastKey]) target[lastKey] = {};
//       target[lastKey][lang] = value;

//       return newData;
//     });
//   };

//   const handleInputChange = (field, value) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleInclusionNumberChange = (value) => {
//     setFormData((prev) => ({
//       ...prev,
//       curriculum: {
//         ...prev.curriculum,
//         inclusions: {
//           ...prev.curriculum.inclusions,
//           consultationMinutesPerDay: parseInt(value) || 0,
//         },
//       },
//     }));
//   };

//   // ─────────────────────────────────────────────
// //  ADD / UPDATE / REMOVE Handlers (replace old ones)
// // ─────────────────────────────────────────────

// const addMultiLangArrayItem = (path) => {
//   const tempKey = path.split(".").pop();
//   const value = tempInputs[tempKey]?.trim();
//   if (!value) return;

//   setFormData((prev) => {
//     const newData = structuredClone(prev);
//     const parts = path.split(".");
//     let target = newData;
//     for (const p of parts) target = target[p];

//     target.push({ [activeLang]: value });   // only current language (others stay empty)

//     return newData;
//   });

//   setTempInputs((prev) => ({ ...prev, [tempKey]: "" }));
// };

// const updateMultiLangArrayItem = (path, index, lang, value) => {
//   setFormData((prev) => {
//     const newData = structuredClone(prev);
//     const parts = path.split(".");
//     let target = newData;
//     for (const p of parts) target = target[p];

//     if (!target[index]) target[index] = {};
//     target[index][lang] = value?.trim() || undefined;

//     // Auto-remove completely empty item
//     if (Object.keys(target[index]).length === 0) {
//       target.splice(index, 1);
//     }

//     return newData;
//   });
// };

// const removeArrayItem = (path, index) => {
//   setFormData((prev) => {
//     const newData = structuredClone(prev);
//     const parts = path.split(".");
//     let target = newData;
//     for (const p of parts) target = target[p];
//     target.splice(index, 1);
//     return newData;
//   });
// };

// // Small reusable language tab button
// const LangTab = ({ lang }) => (
//   <button
//     type="button"
//     onClick={() => setActiveLang(lang.code)}
//     className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
//       activeLang === lang.code
//         ? "bg-indigo-600 text-white"
//         : "bg-gray-200 text-gray-700 hover:bg-gray-300"
//     }`}
//   >
//     {lang.short}
//   </button>
// );

// // ─────────────────────────────────────────────
// //  MULTI-LANG ARRAY FIELD (NEW CLEAN VERSION)
// // ─────────────────────────────────────────────

// const MultiLangArrayField = ({ label, path, items }) => {
//   const tempKey = path.split(".").pop();

//   return (
//     <div className="space-y-3">
//       {/* Label + Language Tabs */}
//       <div className="flex items-center justify-between">
//         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//           {label}
//         </label>
//         <div className="flex gap-2">
//           {LANGUAGES.map((l) => (
//             <LangTab key={l.code} lang={l} />
//           ))}
//         </div>
//       </div>

//       {/* Add new item */}
//       <div className="flex gap-2">
//         <input
//           type="text"
//           className="flex-1 px-5 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-indigo-400 outline-none font-medium"
//           value={tempInputs[tempKey] || ""}
//           onChange={(e) => setTempInputs((p) => ({ ...p, [tempKey]: e.target.value }))}
//           placeholder={`Add in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
//           onKeyDown={(e) => {
//             if (e.key === "Enter") {
//               e.preventDefault();
//               addMultiLangArrayItem(path);
//             }
//           }}
//         />
//         <button
//           type="button"
//           onClick={() => addMultiLangArrayItem(path)}
//           className="px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
//         >
//           <Plus size={20} />
//         </button>
//       </div>

//       {/* List of items */}
//       {items?.length > 0 && (
//         <div className="space-y-3 mt-4">
//           {items.map((item, idx) => {
//             const currentValue = item?.[activeLang] || "";

//             return (
//               <div
//                 key={`${path}-${idx}`}   
//                 className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col gap-3"
//               >
//                 {/* Header with current text + badges */}
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center gap-3 flex-1">
//                     <span className="font-semibold text-gray-800 text-base">
//                       {currentValue || (
//                         <span className="text-gray-400 italic">
//                           No {LANGUAGES.find((l) => l.code === activeLang)?.label} text yet
//                         </span>
//                       )}
//                     </span>

//                     {/* Language badges */}
//                     <div className="flex gap-1">
//                       {LANGUAGES.map((lang) => (
//                         <span
//                           key={lang.code}
//                           className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
//                             item?.[lang.code]
//                               ? "bg-green-100 text-green-700"
//                               : "bg-gray-200 text-gray-500"
//                           }`}
//                         >
//                           {lang.short}
//                         </span>
//                       ))}
//                     </div>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() => removeArrayItem(path, idx)}
//                     className="text-red-600 hover:bg-red-50 p-1.5 rounded transition"
//                   >
//                     <X size={18} />
//                   </button>
//                 </div>

//                 {/* Edit input - now clean controlled input */}
//                 <input
//                   type="text"
//                   className="w-full px-4 py-3 bg-white rounded-xl border border-gray-300 focus:border-indigo-400 outline-none text-sm font-medium"
//                   value={currentValue}
//                   onChange={(e) =>
//                     updateMultiLangArrayItem(path, idx, activeLang, e.target.value)
//                   }
//                   placeholder={`Edit in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
//                 />
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// };

//   return (
//     <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
//       {/* Header */}
//       <div className="mb-10 flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => navigate("/admin/programs")}
//             className="p-3 bg-white border rounded-xl hover:bg-gray-50"
//           >
//             <ArrowLeft size={20} />
//           </button>
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900">
//               {isEditMode ? "Edit Program" : "Create New Program"}
//             </h1>
//             <p className="text-gray-600 mt-1">
//               {isEditMode ? "Update existing program" : "Add a new wellness program"}
//             </p>
//           </div>
//         </div>

//         <button
//           onClick={handleSubmit}
//           disabled={loading}
//           className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold shadow hover:bg-gray-800 disabled:opacity-60 transition"
//         >
//           <Save size={18} />
//           {loading ? "Saving..." : isEditMode ? "Update" : "Create"}
//         </button>
//       </div>

//       <form className="space-y-8">
//         {/* ─── BASIC INFO ──────────────────────────────────────── */}
//         <section className="bg-white rounded-2xl border shadow-sm p-8">
//          <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
//           <div className="flex items-center gap-3 mb-6">
//             <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
//               <BookOpen className="text-indigo-600" size={24} />
//             </div>
//             <h2 className="text-xl font-black text-gray-900">Basic Information</h2>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Program Name */}
//             <div className="md:col-span-2 space-y-3">
//               <div className="flex items-center justify-between">
//                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                   Program Name *
//                 </label>
//                 <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
//               </div>
//               <input
//                 type="text"
//                 required
//                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                 value={formData.name[activeLang] || ""}
//                onChange={(e) => handleMultiLangChange("name", activeLang, e.target.value)}
//                 placeholder={`Program name in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
//               />
//             </div>

//             {/* Code */}
//             <div className="space-y-2">
//               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Program Code *</label>
//               <input
//                 type="text"
//                 required
//                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all uppercase"
//                 value={formData.code}
//                 onChange={(e) => handleInputChange("code", e.target.value.toUpperCase())}
//                 placeholder="e.g., NDS_RESIDENTIAL"
//               />
//             </div>

//             {/* Description */}
//             <div className="md:col-span-2 space-y-3">
//               <div className="flex items-center justify-between">
//                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description *</label>
//                 <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
//               </div>
//               <textarea
//                 required
//                 rows="4"
//                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
//                 value={formData.description[activeLang] || ""}
//                 onChange={(e) => handleMultiLangChange("description", activeLang, e.target.value)}
//                 placeholder={`Description in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
//               />
//             </div>

//             {/* Philosophy */}
//             <div className="md:col-span-2 space-y-3">
//               <div className="flex items-center justify-between">
//                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Philosophy (Optional)</label>
//                 <div className="flex gap-2">{LANGUAGES.map((lang) => <LangTab key={lang.code} lang={lang} />)}</div>
//               </div>
//               <textarea
//                 rows="3"
//                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
//                 value={formData.philosophy[activeLang] || ""}
//                 onChange={(e) => handleMultiLangChange("philosophy", activeLang, e.target.value)}
//                 placeholder={`Philosophy in ${LANGUAGES.find((l) => l.code === activeLang)?.label}`}
//               />
//             </div>

//             {/* Thumbnail */}
//             <div className="md:col-span-2 space-y-2">
//               <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail Image (Optional)</label>
//               <div className="space-y-3">
//                 <input
//                   type="file"
//                   accept="image/*"
//                   className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
//                   onChange={(e) => {
//                     const file = e.target.files[0];
//                     if (file) {
//                       setThumbnailFile(file);
//                       const reader = new FileReader();
//                       reader.onloadend = () => setThumbnailPreview(reader.result);
//                       reader.readAsDataURL(file);
//                     }
//                   }}
//                 />
//                 {thumbnailPreview && (
//                   <div className="relative inline-block">
//                     <img
//                       src={thumbnailPreview}
//                       alt="Thumbnail preview"
//                       className="w-64 h-40 object-cover rounded-xl border-2 border-gray-200 shadow-md"
//                     />
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setThumbnailFile(null);
//                         setThumbnailPreview("");
//                         setFormData((prev) => ({ ...prev, thumbnail: "" }));
//                       }}
//                       className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-all shadow-lg"
//                     >
//                       <X size={16} />
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Active */}
//             <div className="flex items-center gap-3">
//               <input
//                 type="checkbox"
//                 id="isActive"
//                 checked={formData.isActive}
//                 onChange={(e) => handleInputChange("isActive", e.target.checked)}
//                 className="w-5 h-5 rounded border-gray-300"
//               />
//               <label htmlFor="isActive" className="font-bold text-gray-700">Program is Active</label>
//             </div>
//           </div>
//         </div>

//         </section>

//         {/* ─── CURRICULUM ──────────────────────────────────────── */}
//         <section className="bg-white rounded-2xl border shadow-sm p-8">
//           <div className="flex items-center gap-3 mb-6">
//             <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
//               <FileText className="text-green-600" size={24} />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900">Curriculum</h2>
//           </div>

//           <div className="space-y-8">
//             {/* Overview */}
//             <div className="space-y-3">
//               <div className="flex items-center justify-between">
//                 <label className="text-sm font-semibold text-gray-700">Overview *</label>
//                 <div className="flex gap-2">{LANGUAGES.map((l) => <LangTab key={l.code} lang={l} />)}</div>
//               </div>
//               <textarea
//                 required
//                 rows={5}
//                 className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-indigo-400 outline-none resize-y"
//                 value={formData.curriculum.overview[activeLang] || ""}
//                 onChange={(e) => handleMultiLangChange("curriculum.overview", activeLang, e.target.value)}
//                 placeholder={`Write overview in ${LANGUAGES.find((l) => l.code === activeLang)?.label}...`}
//               />
//             </div>

//             {/* Inclusions – now multilingual arrays */}
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//               <MultiLangArrayField
//                 label="Diet Inclusions"
//                 path="curriculum.inclusions.diet"
//                 items={formData.curriculum.inclusions.diet}
//               />

//               <MultiLangArrayField  
//                 label="Reports Included"
//                 path="curriculum.inclusions.reports"
//                 items={formData.curriculum.inclusions.reports}
//               />

//               <div className="lg:col-span-2">
//                 <MultiLangArrayField
//                   label="Therapies"
//                   path="curriculum.inclusions.therapies"
//                   items={formData.curriculum.inclusions.therapies}
//                 />
//               </div>

//               {/* Consultation minutes – number – no language */}
//               <div className="space-y-2">
//                 <label className="text-sm font-semibold text-gray-700">Consultation Minutes / Day</label>
//                 <input
//                   type="number"
//                   min="0"
//                   className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-indigo-400 outline-none"
//                   value={formData.curriculum.inclusions.consultationMinutesPerDay || 0}
//                   onChange={(e) => handleInclusionNumberChange(e.target.value)}
//                 />
//               </div>
//             </div>

//             <MultiLangArrayField
//               label="Exclusions"
//               path="curriculum.exclusions"
//               items={formData.curriculum.exclusions}
//             />

//             <MultiLangArrayField
//               label="Expected Outcomes"
//               path="curriculum.outcomes"
//               items={formData.curriculum.outcomes}
//             />
//           </div>
//         </section>

//         {/* Pricing Options – label should be multilingual inside PricingMatrixEditor */}
//         <section className="bg-white rounded-2xl border shadow-sm p-8">
//           <div className="flex items-center gap-3 mb-6">
//             <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
//               <DollarSign className="text-amber-600" size={24} />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900">Pricing Options</h2>
//           </div>

//           <PricingMatrixEditor
//             pricingOptions={formData.pricingOptions}
//             onChange={(updated) => setFormData((p) => ({ ...p, pricingOptions: updated }))}
//             stayTypes={STAY_TYPES}
//             activeLang={activeLang}           // ← pass active language
//             languages={LANGUAGES}             // ← pass all languages
//           />
//         </section>

//         {/* Notes – now multilingual */}
//         <section className="bg-white rounded-2xl border shadow-sm p-8">
//           <div className="flex items-center gap-3 mb-6">
//             <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
//               <StickyNote className="text-purple-600" size={24} />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900">Additional Notes</h2>
//           </div>

//           <MultiLangArrayField
//             label="Notes"
//             path="notes"
//             items={formData.notes}
//           />
//         </section>
//       </form>
//     </div>
//   );
// };

// export default AdminProgramForm;




// // import React, { useState, useEffect } from 'react';
// // import { useParams, useNavigate } from 'react-router-dom';
// // import programApi from '../../services/programApi';
// // import {
// //     Save,
// //     ArrowLeft,
// //     BookOpen,
// //     FileText,
// //     DollarSign,
// //     StickyNote,
// //     Plus,
// //     Trash2,
// //     X,
// // } from 'lucide-react';
// // import PricingMatrixEditor from '../../components/admin/PricingMatrixEditor';

// // const STAY_TYPES = [
// //     { value: 'Up / Down', label: 'Up / Down' },
// //     { value: 'FAMILY_ROOM', label: 'Family Room' },
// //     { value: 'DELUXE', label: 'Deluxe' }
// // ];

// // const AdminProgramForm = () => {
// //     const { id } = useParams();
// //     const navigate = useNavigate();
// //     const isEditMode = Boolean(id);

// //     const [loading, setLoading] = useState(false);
// //     const [formData, setFormData] = useState({
// //         name: '',
// //         code: '',
// //         description: '',
// //         philosophy: '',
// //         thumbnail: '',
// //         isActive: true,
// //         curriculum: {
// //             overview: '',
// //             inclusions: {
// //                 diet: [],
// //                 reports: [],
// //                 therapies: [],
// //                 consultationMinutesPerDay: 0,
// //             },
// //             exclusions: [],
// //             outcomes: [],
// //         },
// //         pricingOptions: [],
// //         notes: [],
// //     });

// //     // Temporary input states for array fields
// //     const [tempInputs, setTempInputs] = useState({
// //         diet: '',
// //         report: '',
// //         therapy: '',
// //         exclusion: '',
// //         outcome: '',
// //     });

// //     const [newNote, setNewNote] = useState({
// //         label: '',
// //         note: '',
// //     });
// //     const [thumbnailFile, setThumbnailFile] = useState(null);
// //     const [thumbnailPreview, setThumbnailPreview] = useState('');

// //     useEffect(() => {
// //         if (isEditMode) {
// //             fetchProgram();
// //         }
// //     }, [id]);

// //     const fetchProgram = async () => {
// //         setLoading(true);
// //         try {
// //             const response = await programApi.getProgramById(id);
// //             setFormData(response.data);
// //             // Set preview if thumbnail exists
// //             if (response.data.thumbnail) {
// //                 setThumbnailPreview(`${import.meta.env.VITE_API_URL}${response.data.thumbnail}`);
// //             }
// //         } catch (error) {
// //             console.error('Failed to fetch program:', error);
// //             alert('Failed to load program');
// //             navigate('/admin/programs');
// //         } finally {
// //             setLoading(false);
// //         }
// //     };

// //     const handleSubmit = async (e) => {
// //         e.preventDefault();
// //         setLoading(true);

// //         try {
// //             // Clean the data before sending
// //             const cleanedData = {
// //                 ...formData,
// //                 pricingOptions: formData.pricingOptions.map(option => {
// //                     const cleaned = { ...option };
// //                     // Remove temporary _id if it starts with "temp_"
// //                     if (cleaned._id && cleaned._id.toString().startsWith('temp_')) {
// //                         delete cleaned._id;
// //                     }
// //                     return cleaned;
// //                 }),
// //             };

// //             // Create FormData for file upload
// //             const formDataToSend = new FormData();

// //             // Add thumbnail file if selected
// //             if (thumbnailFile) {
// //                 formDataToSend.append('programThumbnail', thumbnailFile);
// //             }

// //             // Add all other data as JSON string
// //             formDataToSend.append('name', cleanedData.name);
// //             formDataToSend.append('code', cleanedData.code);
// //             formDataToSend.append('description', cleanedData.description);
// //             formDataToSend.append('philosophy', cleanedData.philosophy || '');
// //             formDataToSend.append('isActive', cleanedData.isActive);
// //             formDataToSend.append('curriculum', JSON.stringify(cleanedData.curriculum));
// //             formDataToSend.append('pricingOptions', JSON.stringify(cleanedData.pricingOptions));
// //             formDataToSend.append('notes', JSON.stringify(cleanedData.notes));

// //             // Keep existing thumbnail if no new file uploaded
// //             if (!thumbnailFile && cleanedData.thumbnail) {
// //                 formDataToSend.append('thumbnail', cleanedData.thumbnail);
// //             }

// //             if (isEditMode) {
// //                 await programApi.updateProgram(id, formDataToSend);
// //                 alert('Program updated successfully!');
// //             } else {
// //                 await programApi.createProgram(formDataToSend);
// //                 alert('Program created successfully!');
// //             }
// //             navigate('/admin/programs');
// //         } catch (error) {
// //             console.error('Failed to save program:', error);
// //             alert(error.response?.data?.message || 'Failed to save program');
// //         } finally {
// //             setLoading(false);
// //         }
// //     };

// //     const handleInputChange = (field, value) => {
// //         setFormData(prev => ({ ...prev, [field]: value }));
// //     };

// //     const handleCurriculumChange = (field, value) => {
// //         setFormData(prev => ({
// //             ...prev,
// //             curriculum: { ...prev.curriculum, [field]: value },
// //         }));
// //     };

// //     const handleInclusionChange = (field, value) => {
// //         setFormData(prev => ({
// //             ...prev,
// //             curriculum: {
// //                 ...prev.curriculum,
// //                 inclusions: { ...prev.curriculum.inclusions, [field]: value },
// //             },
// //         }));
// //     };

// //     const addArrayItem = (arrayPath, value) => {
// //         if (!value.trim()) return;

// //         const parts = arrayPath.split('.');

// //         if (parts.length === 3) {
// //             // 3-level nested array (e.g., curriculum.inclusions.diet)
// //             const [parent, child, field] = parts;
// //             setFormData(prev => {
// //                 const currentArray = prev[parent]?.[child]?.[field];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [parent]: {
// //                         ...prev[parent],
// //                         [child]: {
// //                             ...prev[parent][child],
// //                             [field]: [...safeArray, value.trim()],
// //                         },
// //                     },
// //                 };
// //             });
// //         } else if (parts.length === 2) {
// //             // 2-level nested array (e.g., curriculum.exclusions)
// //             const [parent, field] = parts;
// //             setFormData(prev => {
// //                 const currentArray = prev[parent]?.[field];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [parent]: {
// //                         ...prev[parent],
// //                         [field]: [...safeArray, value.trim()],
// //                     },
// //                 };
// //             });
// //         } else {
// //             // Top-level array (e.g., notes)
// //             setFormData(prev => {
// //                 const currentArray = prev[arrayPath];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [arrayPath]: [...safeArray, value.trim()],
// //                 };
// //             });
// //         }

// //         // Clear temp input
// //         const inputKey = arrayPath.split('.').pop();
// //         setTempInputs(prev => ({ ...prev, [inputKey]: '' }));
// //     };

// //     const removeArrayItem = (arrayPath, index) => {
// //         const parts = arrayPath.split('.');

// //         if (parts.length === 3) {
// //             // 3-level nested array (e.g., curriculum.inclusions.diet)
// //             const [parent, child, field] = parts;
// //             setFormData(prev => {
// //                 const currentArray = prev[parent]?.[child]?.[field];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [parent]: {
// //                         ...prev[parent],
// //                         [child]: {
// //                             ...prev[parent][child],
// //                             [field]: safeArray.filter((_, i) => i !== index),
// //                         },
// //                     },
// //                 };
// //             });
// //         } else if (parts.length === 2) {
// //             // 2-level nested array (e.g., curriculum.exclusions)
// //             const [parent, field] = parts;
// //             setFormData(prev => {
// //                 const currentArray = prev[parent]?.[field];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [parent]: {
// //                         ...prev[parent],
// //                         [field]: safeArray.filter((_, i) => i !== index),
// //                     },
// //                 };
// //             });
// //         } else {
// //             // Top-level array (e.g., notes)
// //             setFormData(prev => {
// //                 const currentArray = prev[arrayPath];
// //                 const safeArray = Array.isArray(currentArray) ? currentArray : [];
// //                 return {
// //                     ...prev,
// //                     [arrayPath]: safeArray.filter((_, i) => i !== index),
// //                 };
// //             });
// //         }
// //     };

// //     return (
// //         <div className="max-w-[1400px] mx-auto py-6 px-4">
// //             {/* Header */}
// //             <div className="mb-8 flex items-center justify-between">
// //                 <div className="flex items-center gap-4">
// //                     <button
// //                         onClick={() => navigate('/admin/programs')}
// //                         className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all"
// //                     >
// //                         <ArrowLeft size={20} />
// //                     </button>
// //                     <div>
// //                         <h1 className="text-3xl font-black text-gray-900">
// //                             {isEditMode ? 'Edit Program' : 'Create New Program'}
// //                         </h1>
// //                         <p className="text-gray-500 mt-1">
// //                             {isEditMode ? 'Update program details and pricing' : 'Set up a new wellness program'}
// //                         </p>
// //                     </div>
// //                 </div>
// //                 <button
// //                     onClick={handleSubmit}
// //                     disabled={loading}
// //                     className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:translate-y-[-2px] transition-all disabled:opacity-50"
// //                 >
// //                     <Save size={18} />
// //                     {loading ? 'Saving...' : isEditMode ? 'Update Program' : 'Create Program'}
// //                 </button>
// //             </div>

// //             <form onSubmit={handleSubmit} className="space-y-6">
// //                 {/* Basic Information */}
// //                 <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
// //                     <div className="flex items-center gap-3 mb-6">
// //                         <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
// //                             <BookOpen className="text-indigo-600" size={24} />
// //                         </div>
// //                         <h2 className="text-xl font-black text-gray-900">Basic Information</h2>
// //                     </div>

// //                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //                         <div className="space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Program Name *
// //                             </label>
// //                             <input
// //                                 type="text"
// //                                 required
// //                                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
// //                                 value={formData.name}
// //                                 onChange={(e) => handleInputChange('name', e.target.value)}
// //                                 placeholder="e.g., Naturopathy Detox & Stress Management"
// //                             />
// //                         </div>

// //                         <div className="space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Program Code *
// //                             </label>
// //                             <input
// //                                 type="text"
// //                                 required
// //                                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all uppercase"
// //                                 value={formData.code}
// //                                 onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
// //                                 placeholder="e.g., NDS_RESIDENTIAL"
// //                             />
// //                         </div>

// //                         <div className="md:col-span-2 space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Description *
// //                             </label>
// //                             <textarea
// //                                 required
// //                                 rows="4"
// //                                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
// //                                 value={formData.description}
// //                                 onChange={(e) => handleInputChange('description', e.target.value)}
// //                                 placeholder="Brief description of the program..."
// //                             />
// //                         </div>

// //                         <div className="md:col-span-2 space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Philosophy (Optional)
// //                             </label>
// //                             <textarea
// //                                 rows="3"
// //                                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-indigo-400 transition-all"
// //                                 value={formData.philosophy}
// //                                 onChange={(e) => handleInputChange('philosophy', e.target.value)}
// //                                 placeholder="Program philosophy and approach..."
// //                             />
// //                         </div>

// //                         <div className="md:col-span-2 space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Thumbnail Image (Optional)
// //                             </label>
// //                             <div className="space-y-3">
// //                                 <input
// //                                     type="file"
// //                                     accept="image/*"
// //                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
// //                                     onChange={(e) => {
// //                                         const file = e.target.files[0];
// //                                         if (file) {
// //                                             setThumbnailFile(file);
// //                                             // Create preview
// //                                             const reader = new FileReader();
// //                                             reader.onloadend = () => {
// //                                                 setThumbnailPreview(reader.result);
// //                                             };
// //                                             reader.readAsDataURL(file);
// //                                         }
// //                                     }}
// //                                 />
// //                                 {thumbnailPreview && (
// //                                     <div className="relative inline-block">
// //                                         <img
// //                                             src={thumbnailPreview}
// //                                             alt="Thumbnail preview"
// //                                             className="w-64 h-40 object-cover rounded-xl border-2 border-gray-200 shadow-md"
// //                                         />
// //                                         <button
// //                                             type="button"
// //                                             onClick={() => {
// //                                                 setThumbnailFile(null);
// //                                                 setThumbnailPreview('');
// //                                                 setFormData(prev => ({ ...prev, thumbnail: '' }));
// //                                             }}
// //                                             className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-all shadow-lg"
// //                                             title="Remove image"
// //                                         >
// //                                             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
// //                                                 <line x1="18" y1="6" x2="6" y2="18"></line>
// //                                                 <line x1="6" y1="6" x2="18" y2="18"></line>
// //                                             </svg>
// //                                         </button>
// //                                     </div>
// //                                 )}
// //                             </div>
// //                         </div>

// //                         <div className="flex items-center gap-3">
// //                             <input
// //                                 type="checkbox"
// //                                 id="isActive"
// //                                 checked={formData.isActive}
// //                                 onChange={(e) => handleInputChange('isActive', e.target.checked)}
// //                                 className="w-5 h-5 rounded border-gray-300"
// //                             />
// //                             <label htmlFor="isActive" className="font-bold text-gray-700">
// //                                 Program is Active
// //                             </label>
// //                         </div>
// //                     </div>
// //                 </div>

// //                 {/* Curriculum Section */}
// //                 <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
// //                     <div className="flex items-center gap-3 mb-6">
// //                         <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
// //                             <FileText className="text-green-600" size={24} />
// //                         </div>
// //                         <h2 className="text-xl font-black text-gray-900">Curriculum</h2>
// //                     </div>

// //                     <div className="space-y-6">
// //                         <div className="space-y-2">
// //                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                 Overview
// //                             </label>
// //                             <textarea
// //                                 rows="3"
// //                                 className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm resize-none border-2 border-transparent focus:border-green-400 transition-all"
// //                                 value={formData.curriculum.overview}
// //                                 onChange={(e) => handleCurriculumChange('overview', e.target.value)}
// //                                 placeholder="Curriculum overview..."
// //                             />
// //                         </div>

// //                         {/* Inclusions */}
// //                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //                             {/* Diet */}
// //                             <ArrayInputField
// //                                 label="Diet Inclusions"
// //                                 items={formData.curriculum.inclusions.diet}
// //                                 tempValue={tempInputs.diet}
// //                                 onTempChange={(val) => setTempInputs(prev => ({ ...prev, diet: val }))}
// //                                 onAdd={() => addArrayItem('curriculum.inclusions.diet', tempInputs.diet)}
// //                                 onRemove={(idx) => removeArrayItem('curriculum.inclusions.diet', idx)}
// //                                 placeholder="e.g., Organic vegetarian meals"
// //                             />

// //                             {/* Reports */}
// //                             <ArrayInputField
// //                                 label="Reports Included"
// //                                 items={formData.curriculum.inclusions.reports}
// //                                 tempValue={tempInputs.report}
// //                                 onTempChange={(val) => setTempInputs(prev => ({ ...prev, report: val }))}
// //                                 onAdd={() => addArrayItem('curriculum.inclusions.reports', tempInputs.report)}
// //                                 onRemove={(idx) => removeArrayItem('curriculum.inclusions.reports', idx)}
// //                                 placeholder="e.g., Blood test analysis"
// //                             />

// //                             {/* Therapies */}
// //                             <div className="md:col-span-2">
// //                                 <ArrayInputField
// //                                     label="Therapies"
// //                                     items={formData.curriculum.inclusions.therapies}
// //                                     tempValue={tempInputs.therapy}
// //                                     onTempChange={(val) => setTempInputs(prev => ({ ...prev, therapy: val }))}
// //                                     onAdd={() => addArrayItem('curriculum.inclusions.therapies', tempInputs.therapy)}
// //                                     onRemove={(idx) => removeArrayItem('curriculum.inclusions.therapies', idx)}
// //                                     placeholder="e.g., Yoga, Meditation, Acupuncture"
// //                                 />
// //                             </div>

// //                             {/* Consultation Minutes */}
// //                             <div className="space-y-2">
// //                                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                                     Consultation Minutes/Day
// //                                 </label>
// //                                 <input
// //                                     type="number"
// //                                     min="0"
// //                                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-green-400 transition-all"
// //                                     value={formData.curriculum.inclusions.consultationMinutesPerDay}
// //                                     onChange={(e) => handleInclusionChange('consultationMinutesPerDay', parseInt(e.target.value) || 0)}
// //                                 />
// //                             </div>
// //                         </div>

// //                         {/* Exclusions */}
// //                         <ArrayInputField
// //                             label="Exclusions"
// //                             items={formData.curriculum.exclusions}
// //                             tempValue={tempInputs.exclusion}
// //                             onTempChange={(val) => setTempInputs(prev => ({ ...prev, exclusion: val }))}
// //                             onAdd={() => addArrayItem('curriculum.exclusions', tempInputs.exclusion)}
// //                             onRemove={(idx) => removeArrayItem('curriculum.exclusions', idx)}
// //                             placeholder="e.g., Travel expenses not included"
// //                         />

// //                         {/* Outcomes */}
// //                         <ArrayInputField
// //                             label="Expected Outcomes"
// //                             items={formData.curriculum.outcomes}
// //                             tempValue={tempInputs.outcome}
// //                             onTempChange={(val) => setTempInputs(prev => ({ ...prev, outcome: val }))}
// //                             onAdd={() => addArrayItem('curriculum.outcomes', tempInputs.outcome)}
// //                             onRemove={(idx) => removeArrayItem('curriculum.outcomes', idx)}
// //                             placeholder="e.g., Improved stress management"
// //                         />
// //                     </div>
// //                 </div>

// //                 {/* Pricing Matrix Editor */}
// //                 <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
// //                     <div className="flex items-center gap-3 mb-6">
// //                         <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
// //                             <DollarSign className="text-yellow-600" size={24} />
// //                         </div>
// //                         <h2 className="text-xl font-black text-gray-900">Pricing Options</h2>
// //                     </div>

// //                     <PricingMatrixEditor
// //                         pricingOptions={formData.pricingOptions}
// //                         onChange={(newPricingOptions) => handleInputChange('pricingOptions', newPricingOptions)}
// //                         stayTypes={STAY_TYPES}
// //                     />
// //                 </div>

// //                 {/* Notes */}
// //                 <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-8">
// //                     <div className="flex items-center gap-3 mb-6">
// //                         <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
// //                             <StickyNote className="text-purple-600" size={24} />
// //                         </div>
// //                         <h2 className="text-xl font-black text-gray-900">Additional Notes</h2>
// //                     </div>

// //                     <ArrayInputField
// //                         label="Notes"
// //                         items={formData.notes}
// //                         tempValue={tempInputs.note}
// //                         onTempChange={(val) => setTempInputs(prev => ({ ...prev, note: val }))}
// //                         onAdd={() => addArrayItem('notes', tempInputs.note)}
// //                         onRemove={(idx) => removeArrayItem('notes', idx)}
// //                         placeholder="Add any additional notes..."
// //                     />

// //                 </div>
// //             </form>
// //         </div>
// //     );
// // };

// // // Reusable Array Input Component
// // const ArrayInputField = ({ label, items, tempValue, onTempChange, onAdd, onRemove, placeholder }) => {
// //     const handleKeyPress = (e) => {
// //         if (e.key === 'Enter') {
// //             e.preventDefault();
// //             onAdd();
// //         }
// //     };

// //     return (
// //         <div className="space-y-2">
// //             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                 {label}
// //             </label>
// //             <div className="flex gap-2">
// //                 <input
// //                     type="text"
// //                     className="flex-1 px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
// //                     value={tempValue}
// //                     onChange={(e) => onTempChange(e.target.value)}
// //                     onKeyPress={handleKeyPress}
// //                     placeholder={placeholder}
// //                 />
// //                 <button
// //                     type="button"
// //                     onClick={onAdd}
// //                     className="px-4 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all"
// //                 >
// //                     <Plus size={20} />
// //                 </button>
// //             </div>
// //             {items.length > 0 && (
// //                 <div className="space-y-2 mt-3">
// //                     {items.map((item, idx) => (
// //                         <div key={idx} className="flex items-center gap-2 bg-gray-50 px-4 py-3 rounded-xl">
// //                             <span className="flex-1 text-sm font-semibold text-gray-700">{item}</span>
// //                             <button
// //                                 type="button"
// //                                 onClick={() => onRemove(idx)}
// //                                 className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-all"
// //                             >
// //                                 <X size={16} />
// //                             </button>
// //                         </div>
// //                     ))}
// //                 </div>
// //             )}
// //         </div>
// //     );
// // };

// // export default AdminProgramForm;
