// export const getText = (field, lang = 'en') => {
//   // Early returns for common cases
//   if (!field)                  return '';
//   if (typeof field === 'string') return field;
//   if (Array.isArray(field))    return field.join(', ') || ''; // rare case

//   // Object → pick best translation
//   if (typeof field === 'object' && field !== null) {
//     // Order of preference is intentional
//     return (
//       field[lang] ??             // requested language
//       field.en   ??              // English (universal fallback)
//       field.hi   ??              // Hindi
//       field.gu   ??              // Gujarati (since you're in Surat)
//       Object.values(field)[0] ?? // anything else
//       ''
//     );
//   }

//   return String(field);
// };


/**
 * Safely extracts localized text from a field.
 * Supports: string, {en: "...", hi: "...", gu: "..."}, null/undefined, arrays
 * 
 * @param {any} field - The value to localize (title, description, etc.)
 * @param {string} [lang='en'] - Preferred language code
 * @param {string} [fallback=''] - Text to return if no valid string is found
 * @returns {string} Localized string or fallback
 */
export const getText = (field, lang = 'en', fallback = '') => {
  // Nothing to work with
  if (field == null) return fallback;

  // Already a string → fastest path
  if (typeof field === 'string') return field;

  // Rare: array of strings/names → join with comma
  if (Array.isArray(field)) {
    return field
      .filter(Boolean)
      .map(String)
      .join(', ') || fallback;
  }

  // Most common case: { en: "...", hi: "...", gu: "..." }
  if (typeof field === 'object' && field !== null) {
    const preferred =
      field[lang] ??
      field.en   ??
      field.hi   ??
      field.gu   ??
      // Last resort: first non-empty string value we find
      Object.values(field).find(v => typeof v === 'string' && v.trim()) ??
      fallback;

    // Make sure we never return non-string
    return typeof preferred === 'string' ? preferred : fallback;
  }

  // Everything else (number, boolean, function, symbol, etc.)
  // In production you usually want '' instead of String(field)
  return fallback;
};