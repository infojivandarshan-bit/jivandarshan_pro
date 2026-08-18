// frontend/src/utils/productUtils.js

/**
 * Get the best available product title in the requested language
 * @param {Object} product - Product object from API
 * @param {string} lang - Language code ('en', 'hi', 'gu', etc.)
 * @returns {string} Localized title or fallback
 */
export const getProductTitle = (product, lang = 'en') => {
  if (!product) return '';

  // Most specific → most general fallback chain
  return (
    product.titles?.[lang] ||
    product.titles?.en ||
    product.title ||
    product.name ||           // in case some endpoints use "name"
    'Untitled Product'
  );
};

/**
 * Get the localized product description (raw HTML)
 * @param {Object} product
 * @param {string} lang
 * @returns {string} HTML string or empty
 */
export const getProductDescriptionHtml = (product, lang = 'en') => {
  if (!product) return '';

  return (
    product.descriptions?.[lang] ||
    product.descriptions?.en ||
    product.body_html ||
    product.description ||    // sometimes APIs use this field
    ''
  );
};

/**
 * Get plain-text version of description (good for cards, search previews, meta tags)
 * @param {string} html - raw HTML
 * @param {number} maxLength - optional truncation
 * @returns {string} clean text
 */
export const getPlainDescription = (html, maxLength = 160) => {
  if (!html) return 'No description available';

  const text = html
    .replace(/<[^>]+>/g, '')           // strip HTML tags
    .replace(/\s+/g, ' ')              // normalize whitespace
    .trim();

  if (text.length <= maxLength) return text;

  // Truncate nicely (avoid cutting words)
  return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
};

/**
 * Convenience: plain description directly from product object
 */
export const getProductPlainDescription = (product, lang = 'en', maxLength = 160) => {
  const html = getProductDescriptionHtml(product, lang);
  return getPlainDescription(html, maxLength);
};