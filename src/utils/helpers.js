// frontend/src/utils/helpers.js

/**
 * Safely resolves a multilingual label to a single string in the desired language
 * @param {string|object} labelField - The label value (string or {en:.., hi:.., gu:..})
 * @param {string} currentLanguage - Current language code ('en', 'hi', 'gu', etc.)
 * @returns {string} Resolved label string
 */
export const getLocalizedLabel = (labelField, currentLanguage = 'en') => {
  if (!labelField) return '';

  // Already a plain string → return it
  if (typeof labelField === 'string') {
    return labelField.trim();
  }

  // Multilingual object (Map style)
  if (typeof labelField === 'object' && labelField !== null) {
    // Try requested language first
    if (labelField[currentLanguage] && typeof labelField[currentLanguage] === 'string') {
      return labelField[currentLanguage].trim();
    }

    // Fallback chain: en → hi → gu → first available non-empty string
    const fallbacks = ['en', 'hi', 'gu'];
    for (const lang of fallbacks) {
      if (labelField[lang] && typeof labelField[lang] === 'string') {
        return labelField[lang].trim();
      }
    }

    // Last resort: any non-empty string value
    for (const val of Object.values(labelField)) {
      if (typeof val === 'string' && val.trim()) {
        return val.trim();
      }
    }
  }

  return '';
};