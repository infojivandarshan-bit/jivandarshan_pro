const RECENTLY_VIEWED_KEY = "recentlyViewedProducts";

export const addToRecentlyViewed = (product) => {
  if (!product || !product.id) return;

  let viewed = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]");

  // Remove if already exists
  viewed = viewed.filter((p) => p.id !== product.id);

  // Add to front
  viewed.unshift({
    id: product.id,
    title: product.title,
    price: product.variants?.[0]?.price || "N/A",
    image: product.image?.src || product.images?.[0]?.src || "/placeholder.jpg",
    handle: product.handle || product.id, // for navigation
  });

  // Keep only last 8
  viewed = viewed.slice(0, 8);

  localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(viewed));
};

export const getRecentlyViewed = () => {
  return JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]");
};