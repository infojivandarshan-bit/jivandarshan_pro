import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Menu, X, ShoppingCart, User, Globe, Search } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import AuthModal from "./AuthModal";
import { format } from "date-fns";
import { slugifyCode, slugifyTitle } from "../../utils/slug";
import { getProductPlainDescription, getProductTitle } from "../../utils/productUtils";

const API_URL = import.meta.env.VITE_API_URL;
const token=localStorage.getItem("token")

const Nav = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const [desktopOpenMenu, setDesktopOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [books, setBooks] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [workshops, setWorkshops] = useState([]);
  const [events, setEvents] = useState([]);
      const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef(null);
  const navRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isCheckoutSuccess = location.pathname === "/checkout-success";
  const hardNavigate = (url) => {
    if (isCheckoutSuccess) {
      window.location.assign(url);
      return true;
    }
    return false;
  };
  const safeNavigate = (url, options) => {
    if (hardNavigate(url)) return;
    navigate(url, options);
  };

  const { cart } = useCart();
  const { user, logout } = useAuth();
  const { t, changeLanguage, language } = useLanguage();

  const getLocalized = (item, field = "name", fallback = "") => {
  if (!item) return fallback;

  const value = item[field];

  if (typeof value === "string" && value.trim()) {
    return value;
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[language] || value.en || value.hi || value.gu || fallback;
  }

  if (field === "description" || field === "overview") {
    const desc = item.description || item.overview || item.curriculum?.overview;
    if (typeof desc === "string") return desc;
    if (desc && typeof desc === "object") {
      return desc[language] || desc.en || fallback;
    }
  }

  return fallback || item.name || "Untitled";
};

  // ────────────────────────────────────────────────
  // Fetch dynamic data for mega menus
  //   ────────────────────────────────────────────────
  useEffect(() => { 
    const fetchData = async () => {
      try {

        const [wsRes, evRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/site/programs?lang=${language}`),
          fetch(`${API_URL}/api/v1/site/event?lang=${language}`)
        ]);

        // ── WORKSHOPS ─────────────────────────
        // console.log("[NAV] Courses status:", wsRes.status, wsRes.ok);

        if (wsRes.ok) {
          const wsJson = await wsRes.json();

          // console.log("[NAV] Courses JSON:", wsJson);

          const possibleData =
            wsJson?.data ||
            wsJson?.courses ||
            wsJson?.results ||
            (Array.isArray(wsJson) ? wsJson : []);

          // console.log("[NAV] Parsed workshops:", possibleData);

          setWorkshops(possibleData);
        }

        // ── EVENTS ────────────────────────────
        // console.log("[NAV] Events status:", evRes.status, evRes.ok);

        if (evRes.ok) {
          const evJson = await evRes.json();

          // console.log("[NAV] Events JSON:", evJson
          const possibleData =
            evJson?.data ||
            evJson?.events ||
            evJson?.results ||
            (Array.isArray(evJson) ? evJson : []);

          setEvents(possibleData);
        }

      } catch (err) {
        console.error("[NAV] Fetch crashed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [language]);

 useEffect(() => {
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/v1/site/products/nav?lang=${language}`);
      const json = await res.json();

      console.log("[PRODUCTS API]", json);

      const allItems = json?.products || json?.data || [];

      // ── Option A: strict filter on product_type ──────────────────
      const bookItems = allItems.filter(p =>
        String(p.product_type || "").trim().toLowerCase() === "books" ||
        String(p.product_type || "").trim() === "Book"
      );

      // ── Option B: more forgiving (use if product_type is empty or inconsistent) ──
      // const bookItems = allItems.filter(p =>
      //   p.title?.toLowerCase().includes("book") ||
      //   p.handle?.toLowerCase().includes("book") ||
      //   p.tags?.some(t => String(t).toLowerCase().includes("book"))
      // );

      setBooks(bookItems);
      setProducts(allItems);

      console.log("[DERIVED BOOKS] count:", bookItems.length);
      console.log("[DERIVED BOOKS] titles:", bookItems.map(b => b.title || b.titles?.en || "no title"));

    } catch (err) {
      console.error("[NAV] Failed to fetch products", err);
    }
  };

  fetchProducts();
}, [language]);   // ← important: depend on language

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/site/recipes/navrecipe`);
        const json = await res.json();
        const allRecipes = json?.data || [];
        // console.log(allRecipes, "recipes.........");

        setRecipes(allRecipes);
      } catch (err) {
        console.error("[NAV] Failed to fetch recipes", err);
      }
    };

    fetchRecipes();
  }, []);
  
   useEffect(() => {
    const fetchDiseases = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/site/diseases`);
        const json = await res.json();
        setDiseases(json?.data || []);
      } catch (err) {
        console.error("[NAV] Failed to fetch diseases", err);
      }
    };
    fetchDiseases();
  }, []);

  // Debounced Live Search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(() => {
      const filtered = products.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered.slice(0, 5)); // Limit to 5 results
      setShowDropdown(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, products]);

  // Handle click outside to close search
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
        setShowDropdown(false);
      }
      if (navRef.current && !navRef.current.contains(event.target)) {
        setDesktopOpenMenu(null);
      }
    };

    if (isSearchOpen || desktopOpenMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchOpen, desktopOpenMenu]);

  useEffect(() => {
    setDesktopOpenMenu(null);
  }, [location.pathname]);

  // ────────────────────────────────────────────────
  // Prepare dynamic mega menu content
  // ────────────────────────────────────────────────
  // const workshopMenu = workshops
  //   .filter((w) => w.isActive === true)
  //   .slice(0, 6)
  //   .map((w) => ({
  //     title: w.name || "Courses",
  //     description: w.description,
  //     subtitle: w.startDate
  //       ? format(new Date(w.startDate), "MMM d, yyyy")
  //       : w.subtitle || "Upcoming",
  //     img: w.thumbnail
  //       ? `${API_URL}${w.thumbnail}`
  //       : "/placeholder-workshop.jpg",
  //     url: `/programs/${w.slug || w._id}`,
  //   }));

  const workshopMenu = workshops
  .filter((w) => w.isActive === true)
  .slice(0, 6)
  .map((w) => {

    const title = getLocalized(w, "name", "Program");

    const description =
      getLocalized(w, "description", "Holistic wellness program")
        .replace(/<[^>]*>/g, "")   
        .substring(0, 80) + "...";

    let subtitle = t("common.upcoming") || "Upcoming";

    if (w.startDate) {
      try {
        const date = new Date(w.startDate);
        subtitle = format(date, "d MMM yyyy");
      } catch {
        subtitle = "Date TBA";
      }
    }

    const slug = slugifyCode(w.code);

    return {
      title,
      description,
      subtitle,
      img: w.thumbnail
        ? `${API_URL}${w.thumbnail}`
        : "/placeholder-workshop.jpg",
      url: `/programs/${slug}`,
    };
  });

  // const eventMenu = events
  //   .filter((e) => e.status !== "closed" && e.status !== "past") // optional filter
  //   .slice(0, 6)
  //   .map((e) => ({
  //     title: e.name || "Event",
  //     subtitle: e.startDate
  //       ? format(new Date(e.startDate), "MMM d, yyyy • hh:mm a")
  //       : "Date TBA",
  //     img: e.thumbnail ? `${API_URL}${e.thumbnail}` : "/placeholder-event.jpg",
  //     url: `/events/${e._id}`,
  //   }));


 const eventMenu = [...events]
  .sort((a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0))
  .slice(0, 6)
  .map((e) => {
    const title = getLocalized(e, "name", "Event");
    const description = getLocalized(e, "description", "").replace(/<[^>]*>/g, "").substring(0, 80) + "...";
    const statusText = e.status ? String(e.status).toUpperCase() : "";

    return {
      title,
      description: description || getLocalized(e, "overview", "Join this special event"),
      subtitle: e.startDate
        ? `${format(new Date(e.startDate), "d MMM yyyy • hh:mm a")}${statusText ? ` • ${statusText}` : ""}`
        : "Date TBA",
      img: e.thumbnail ? `${API_URL}${e.thumbnail}` : "/placeholder-event.jpg",
      url: `/events/${e.slug || e._id}`,
    };
  });

  // Books still static for now (you can make dynamic later)
  const bookMenu = books.slice(0, 6).map((book) => ({
  title: getProductTitle(book, language) || book.title || "Book",
  subtitle: getProductPlainDescription(book, language, 60) || "Book",
  img: book.image || book.images?.[0]?.src || "/placeholder-book.jpg",
  url: `/products/${book.handle || book.id || slugifyTitle(getProductTitle(book, language))}`,
  productId: book.id,
}));

  const nonBookProducts = products
  .filter((p) => p.product_type !== "Books")
  .slice(0, 6)
  .map((p) => ({
    title: getProductTitle(p, language),
    subtitle: p.product_type || "Product",
    description: getProductPlainDescription(p, language, 80),  // ← nice short preview
    img: p.image || p.images?.[0]?.src || "/placeholder-product.jpg",
    url: `/products/${p.handle || p.id}`,
    productId: p.id,
  }));

  const recipeMenu = recipes.slice(0, 6).map((r) => {
 
  const recipeUrl = r.url || `/recipes/${slugifyTitle(getLocalized(r, "title", "recipe")) || r._id}`;

  return {
    title: getLocalized(r, "title", "Recipe"),
    subtitle: getLocalized(r, "subtitle", "Healthy Raw Recipe"),
    img: r.img ? `${API_URL}${r.img}` : "/placeholder-recipe.jpg",
    url: recipeUrl,                  
    recipeId: r._id,
  };
});

  console.log(recipeMenu)

   const diseaseMenu = diseases.slice(0, 6).map((d) => ({
    title: d.name?.[language] || d.name?.en || d.name || "Disease",
    subtitle: "Disease Care",
    img: d.thumbnail ? `${API_URL}${d.thumbnail}` : "/placeholder-disease.jpg",
    url: `/diseases/${d.slug || d._id}`,
  }));

  const navItems = [
    { label: t("nav.home"), url: "/" },
    { label: t("nav.about"), url: "/about" },
    { label: t("nav.products"), url: "/products", megaMenu: nonBookProducts },
    { label: t("nav.recipes"), url: "/recipes", megaMenu: recipeMenu },
    // {
    //   label: t("nav.workshops"),
    //   url: "/workshops",
    //   megaMenu: workshopMenu,
    // },
    { label: t("nav.courses"), url: "/programs", megaMenu: workshopMenu, },
    // {
    //   label: t("nav.events"),
    //   url: "/events",
    //   megaMenu: eventMenu,
    // },
    { label: t("nav.books"),url: "/products?type=books",megaMenu: bookMenu},
        // { label: t("nav.diseases_title") || "Diseases", url: "/diseases", megaMenu: diseaseMenu },
        // {label: t("nav.events"),url: "/events" , megaMenu:eventMenu},
        { label: t("nav.events"), url: "/events", megaMenu: eventMenu },
    // { label: t("nav.volunteer"), url: "/volunteer" },
    { label: t("nav.donation"), url: "/donation" },
    { label: t("nav.appointment"), url: "/appointment" },
    { label: t("nav.contact"), url: "/contact" },
  ];

  const leftItems = navItems.slice(0, 6);
  // console.log("leftItems", leftItems)
  const rightItems = navItems.slice(6);

  const handleSearch = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      if (searchQuery.trim()) {
        safeNavigate(`/products?q=${encodeURIComponent(searchQuery)}`);
        setIsSearchOpen(false);
        setSearchQuery("");
      }
    }
  };

  // ────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────
  return (
    <>
      <nav ref={navRef} className="text-gray-700 sticky top-0 z-50 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 py-3 relative">
          <div className="bg-green-50 rounded-full shadow-md px-6 py-2 flex items-center justify-between relative">
            {/* LEFT NAV ITEMS */}
            <ul className="hidden lg:flex items-center gap-3 lg:justify-start flex-1 min-w-0">
              {leftItems.map((item, index) => (
                <li
                  key={index}
                  className="relative group"
                  onMouseEnter={() => item.megaMenu?.length > 0 && setDesktopOpenMenu(`left-${index}`)}
                  onMouseLeave={() => setDesktopOpenMenu((prev) => (prev === `left-${index}` ? null : prev))}
                >
                  <Link
                    to={item.url || "#"}
                    onClick={(e) => {
                      if (item.megaMenu?.length > 0 && desktopOpenMenu !== `left-${index}`) {
                        e.preventDefault();
                        setDesktopOpenMenu(`left-${index}`);
                        return;
                      }
                      if (hardNavigate(item.url || "#")) {
                        e.preventDefault();
                      }
                    }}
                    className="cursor-pointer flex items-center gap-1 font-medium text-green-900 hover:text-green-700 py-2 px-2 rounded-full text-[15px] lg:text-[14px] xl:text-[15px] whitespace-nowrap"
                  >
                    {item.label}
                    {item.megaMenu?.length > 0 && <ChevronDown size={14} />}
                  </Link>

                  {item.megaMenu?.length > 0 && (
                    <div className={`z-[70] absolute left-0 top-full mt-3 w-[560px] bg-white text-gray-800 rounded-2xl shadow-2xl py-4 border border-gray-100 transition-all duration-200 max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent ${desktopOpenMenu === `left-${index}` ? "opacity-100 visible" : "opacity-0 invisible"} group-hover:opacity-100 group-hover:visible`}>
                      <div className="grid grid-cols-2 gap-3 px-4">
                        {item.megaMenu.map((menu, i) => {
                          console.log(menu.url)
                          return(
                            <div
                            key={i}  
                            onClick={() => {
                              safeNavigate(menu.url, { state: { productId: menu.productId } });
                              setDesktopOpenMenu(null);
                            }}
                            className="flex items-center gap-3 hover:bg-gray-50 rounded-xl transition group/item cursor-pointer"
                          >
                            <img src={menu.img} alt={menu.title} className="w-20 h-20 object-cover rounded-lg shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-green-900 group-hover/item:text-green-700 transition leading-tight">
                                {typeof menu.title === "object" ? menu.title?.[language] : menu.title}
                              </p>
                              <p className="text-[12px] text-gray-700 mt-1 leading-tight line-clamp-1" dangerouslySetInnerHTML={{ __html: menu.description }}></p>
                            </div>
                          </div>
                          )
                          
})}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {/* CENTER LOGO */}
            <Link
              to="/"
              onClick={(e) => {
                if (hardNavigate("/")) e.preventDefault();
              }}
              className={`absolute z-50 transition-opacity duration-300 ${isSearchOpen ? 'max-lg:opacity-0 pointer-events-none' : 'opacity-100'}`}
              style={{
                top: "100%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              <div className="w-20 h-20 md:w-22.5 md:h-22.5 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/NDS.png"
                  alt="Lavender Nature Logo"
                  className="w-full h-full object-contain drop-shadow-md"
                />
              </div>
            </Link>

            {/* RIGHT SIDE – unchanged except dynamic mega menu */}
           <div className="flex items-center gap-4 max-lg:justify-between max-lg:w-full lg:justify-end flex-1 min-w-0">
           <ul className="hidden lg:flex items-center gap-3 lg:justify-end flex-1 min-w-0">
                {rightItems.map((item, index) => (
                  <li
                    key={index}
                    className="relative group"
                    onMouseEnter={() => item.megaMenu?.length > 0 && setDesktopOpenMenu(`right-${index}`)}
                    onMouseLeave={() => setDesktopOpenMenu((prev) => (prev === `right-${index}` ? null : prev))}
                  >
                    <Link
                      to={item.url}
                      onClick={(e) => {
                        if (item.megaMenu?.length > 0 && desktopOpenMenu !== `right-${index}`) {
                          e.preventDefault();
                          setDesktopOpenMenu(`right-${index}`);
                          return;
                        }
                        if (hardNavigate(item.url)) {
                          e.preventDefault();
                        }
                      }}
                      className="cursor-pointer flex items-center gap-1 font-medium text-green-900 hover:text-green-700 py-2 px-1 rounded-full text-[15px] xl:text-[15px] whitespace-nowrap"
                    >
                      {item.label}
                      {item.megaMenu?.length > 0 && <ChevronDown size={14} />}
                    </Link>

                    {/* FIXED SUBMENU FOR RIGHT SIDE */}
                    {item.megaMenu?.length > 0 && (
                      <div className={`z-[70] absolute left-0 top-full mt-3 w-[420px] bg-white rounded-2xl shadow-2xl py-5 border border-gray-100 transition-all duration-200 ${desktopOpenMenu === `right-${index}` ? "opacity-100 visible" : "opacity-0 invisible"} group-hover:opacity-100 group-hover:visible`}>
                        <div className="grid grid-cols-2 gap-4 px-5">
                          {item.megaMenu.map((menu, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                safeNavigate(menu.url, { state: { productId: menu.productId } });
                                setDesktopOpenMenu(null);
                              }}
                              className="flex gap-3 p-3 hover:bg-green-50 rounded-xl cursor-pointer transition"
                            >
                              <img 
                                src={menu.img} 
                                alt={menu.title} 
                                className="w-20 h-20 object-cover rounded-lg shrink-0" 
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-green-900 leading-tight">{menu.title}</p>
                                <p className="text-xs text-gray-600 mt-1.5 line-clamp-2" dangerouslySetInnerHTML={{ __html: menu.description || menu.subtitle }}></p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* Contact Button + icons – unchanged */}
              {/* <Link
                to="/contact"
                className="hidden lg:block text-green-900 px-5 xl:px-6 py-2 hover:bg-green-700 transition text-sm whitespace-nowrap"
              >
                Contact Us
              </Link> */}

              <div className="flex items-center lg:hidden">
                <button
                  className="cursor-pointer p-2 ps-0 hover:bg-gray-100 rounded-full transition"
                  onClick={() => setMobileOpen(!mobileOpen)}
                >
                  {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <Link
                  to="/"
                  onClick={(e) => {
                    if (hardNavigate("/")) e.preventDefault();
                  }}
                  className="cursor-pointer p-2 hover:bg-green-100 rounded-full transition"
                  title="Home"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-900">
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </Link>
              </div>

              <div className="flex items-center gap-2">
                {/* Search Bar */}
                <div className="relative flex items-center" ref={searchRef}>
                  {isSearchOpen ? (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center bg-white border border-green-200 rounded-full shadow-sm pr-1 animate-fadeIn z-60">
                      <input
                        type="text"
                        autoFocus
                        placeholder={t("admin.products.search")}
                        className="bg-transparent border-none outline-none px-4 py-1.5 w-56 sm:w-64 lg:w-64 text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        onBlur={() => {
                          // Allow results click to happen before closing
                          setTimeout(() => setShowDropdown(false), 200);
                        }}
                        onFocus={() => searchQuery && setShowDropdown(true)}
                      />
                      <button
                        onClick={() => {
                          setIsSearchOpen(false);
                          setShowDropdown(false);
                          setSearchQuery("");
                        }}
                        className="p-1 hover:bg-gray-100 rounded-full"
                      >
                        <X size={16} className="text-gray-400" />
                      </button>

                      {/* Search Results Dropdown */}
                      {showDropdown && searchResults.length > 0 && (
                        <div className="absolute top-full right-0 left-0 lg:left-auto mt-2 w-full lg:w-80 bg-white border border-gray-100 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden animate-fadeIn">
                          <div className="px-4 py-2 border-b border-gray-50 mb-1">
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                              {t("admin.products.matching_products")}
                            </p>
                          </div>
                          {searchResults.map((product) => (
                            <Link
                              key={product.id}
                              to={`/products/${product.id}`}
                              className="flex items-center gap-3 px-4 py-2 hover:bg-green-50 transition group"
                              onClick={(e) => {
                                setShowDropdown(false);
                                setIsSearchOpen(false);
                                setSearchQuery("");
                                if (hardNavigate(`/products/${product.id}`)) {
                                  e.preventDefault();
                                }
                              }}
                            >
                              <img
                                src={product.image || "/placeholder.jpg"}
                                alt={product.title}
                                className="w-10 h-10 object-cover rounded-lg"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-green-900 truncate group-hover:text-green-700">
                                  {product.title}
                                </p>
                                <p className="text-xs text-green-800 font-bold">
                                  ₹{product.variants?.[0]?.price}
                                </p>
                              </div>
                            </Link>
                          ))}
                          <button
                            onClick={() => handleSearch({ type: "click" })}
                            className="w-full text-center py-2 text-xs font-bold bg-green-50 mx-2 rounded-lg text-green-900 border-t border-gray-50 hover:bg-green-50"
                          >
                            {t("admin.dashboard.view_all")}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="cursor-pointer pl-2 hover:bg-green-100 rounded-full transition"
                      onClick={() => setIsSearchOpen(true)}
                    >
                      <Search size={22} className="text-green-900" />
                 </div>
                  )}
                </div>

                {/* Globe - Desktop Only */}
                <div
                  className="hidden lg:block relative cursor-pointer p-2 hover:bg-green-100 rounded-full transition"
                  onClick={() => {

                    const cycle = {
                      en: "hi",
                      hi: "gu",
                      gu: "en"
                    };
                    changeLanguage(cycle[language] || "en");
                  }}
                  title="ભાષા બદલો / Change Language"
                >
                  <Globe size={24} className="text-green-900" />
                  <span className="absolute -top-1 -right-1 bg-green-900 text-white text-[10px] px-1 rounded-full font-bold">
                    {language === "en" ? "EN" :
                      language === "hi" ? "HI" :
                        "GU"}
                  </span>
                </div>
                <div
                  className={`relative cursor-pointer ${isSearchOpen ? 'max-lg:hidden' : ''}`}
                  onClick={() => safeNavigate("/cart")}
                >
                  <ShoppingCart size={24} className="text-green-900" />
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                      {cart.length}
                    </span>
                  )}
                </div>

                <div className={`relative group/user ${isSearchOpen ? 'max-lg:hidden' : ''}`}>
                  <div
                    className="relative cursor-pointer p-2 hover:bg-green-100 rounded-full transition"
                    onClick={() =>
                      user ? safeNavigate("/profile") : setIsAuthModalOpen(true)
                    }
                  >
                    <User size={24} className="text-green-900" />
                  </div>

                  {user && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 opacity-0 invisible group-hover/user:opacity-100 group-hover/user:visible transition-all z-50">
                      <div className="px-4 py-2 border-b border-gray-50 mb-1">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                          Signed in as
                        </p>
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.firstName || user.name || "User"}
                        </p>
                      </div>
                      {(user.role === 'admin' || user.role === 'staff' || user.role === 'editor') && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium whitespace-nowrap"
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                      >
                        Profile
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          safeNavigate("/");
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Mobile Menu – now using dynamic data */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-white z-50 overflow-y-auto animate-fadeIn">
          <div className="flex justify-between items-center px-4 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-green-900">Menu</h2>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-full hover:bg-gray-100 transition"
            >
              <X size={26} className="text-green-900" />
            </button>
          </div>

          <div className="px-4 py-6 pb-20">
            {/* Mobile Search */}
            <div className="mb-6 relative">
              <input
                type="text"
                placeholder={t("admin.products.search")}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-800 transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch(e);
                    setMobileOpen(false);
                  }
                }}
              />
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            <ul className="flex flex-col space-y-2">
              {navItems.map((item, index) => (
                <li key={index} className="border-b border-gray-100 pb-2">
                  <div className="flex justify-between items-center w-full">
                    {/* Label / Navigation part */}
                    <button
                      className="flex-1 text-left font-medium py-3 text-green-900 hover:text-green-700 transition text-lg"
                      onClick={() => {
                        setMobileOpen(false);
                        safeNavigate(item.url);
                      }}
                    >
                      {item.label}
                    </button>

                    {/* Chevron / Submenu toggle part */}
                    {item.megaMenu?.length > 0 && (
                      <button
                        className="p-3 -mr-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenu(openMenu === index ? null : index);
                        }}
                      >
                        <ChevronDown
                          size={20}
                          className={`transition-transform duration-300 ${openMenu === index ? "rotate-180" : ""
                            }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Submenu */}
                  {item.megaMenu?.length > 0 && openMenu === index && (
                    <div className="mt-3 mb-4 space-y-3 pl-2 md:pl-4 animate-fadeIn max-h-100 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                      {item.megaMenu.map((menu, i) => (
                        <div
                          key={i}
                          onClick={() => {
                            safeNavigate(menu.url, { state: { productId: menu.productId } });
                            setMobileOpen(false);
                          }}
                          className="flex items-start gap-2 bg-gray-50 rounded-xl p-2 hover:bg-gray-100 transition cursor-pointer"
                        >
                          <img src={menu.img} alt={menu.title} className="w-20 h-20 object-cover rounded-lg shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-[16px] font-semibold text-green-900 leading-tight">
                              {menu.title}
                            </p>
                            <p className="text-[16px] text-gray-600 mt-1 leading-tight">
                              {menu.subtitle}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {/* Language Switcher - Mobile Only */}
            <div className="mt-6 mb-4">
              <button
                onClick={() => {
                  // Cycle: en → hi → gu → en
                  const cycle = {
                    en: "hi",
                    hi: "gu",
                    gu: "en"
                  };
                  changeLanguage(cycle[language] || "en");
                }}
                className="w-full flex items-center justify-center gap-3 bg-green-50 text-green-900 px-5 py-3 rounded-xl font-semibold hover:bg-green-100 transition shadow-sm border border-green-200"
              >
                <Globe size={20} />
                <span>
                  {language === "en" ? "English" :
                    language === "hi" ? "Hindi (हिंदी)" :
                      "Gujarati (ગુજરાતી)"}
                </span>
                <span className="ml-auto bg-green-900 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {language === "en" ? "EN" :
                    language === "hi" ? "HI" :
                      "GU"}
                </span>
              </button>
            </div>


            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-6 block bg-green-900 text-[18px] px-5 py-2 rounded-full font-semibold text-center hover:bg-green-700 text-white transition shadow-md"
            >
              Contact Us
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default Nav;

