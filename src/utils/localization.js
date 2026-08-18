// src/utils/localization.js
export const getLocalized = (
  item,
  field = "name",
  fallback = "",
  language = localStorage.getItem("language") || "en"
) => {
  if (!item) return fallback;

  // Direct localized object: getLocalized(course.title)
  if (
    typeof item === "object" &&
    !Array.isArray(item) &&
    (Object.prototype.hasOwnProperty.call(item, language) ||
      Object.prototype.hasOwnProperty.call(item, "en") ||
      Object.prototype.hasOwnProperty.call(item, "hi") ||
      Object.prototype.hasOwnProperty.call(item, "gu")) &&
    !Object.prototype.hasOwnProperty.call(item, field)
  ) {
    return item[language] || item.en || item.hi || item.gu || fallback;
  }

  if (typeof item === "string") return item || fallback;

  // Direct object with language keys
  if (item[field] && typeof item[field] === "object" && !Array.isArray(item[field])) {
    return item[field][language] || item[field].en || item[field].hi || item[field].gu || fallback;
  }

  // curriculum.overview.en / .hi / .gu pattern
  if (field === "overview" || field === "description") {
    const overview = item.curriculum?.overview || item.overview;
    if (overview && typeof overview === "object") {
      return overview[language] || overview.en || overview.hi || overview.gu || fallback;
    }
  }

  // Plain string fallback
  if (item[field]) return item[field];

  // Common English fallbacks
  if (item.name) return item.name;
  if (item.description) return item.description;

  return fallback;
};
