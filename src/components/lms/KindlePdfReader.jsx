import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Highlighter,
  Loader2,
  Maximize2,
  Minimize2,
  Pencil,
  Search,
  StickyNote,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const normalizeUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${base}${path}`;
};

const legacyStateKeyFor = (url) => `pdf-reader-state:${normalizeUrl(url)}`;
const legacyHighlightKeyFor = (url) => `pdf-reader-highlights:${normalizeUrl(url)}`;

const scopeKeyFor = ({ url, storageScope, userKey }) => {
  const scope = storageScope || normalizeUrl(url);
  const scopePart = encodeURIComponent(String(scope || ""));
  const userPart = encodeURIComponent(String(userKey || "anon"));
  return `${userPart}:${scopePart}`;
};

const stateKeyFor = (meta) => `pdf-reader-state:${scopeKeyFor(meta)}`;
const highlightKeyFor = (meta) => `pdf-reader-highlights:${scopeKeyFor(meta)}`;
const bookmarkKeyFor = (meta) => `pdf-reader-bookmarks:${scopeKeyFor(meta)}`;
const notesKeyFor = (meta) => `pdf-reader-notes:${scopeKeyFor(meta)}`;

const HIGHLIGHT_COLORS = [
  "#facc15", // yellow
  "#22c55e", // green
  "#60a5fa", // blue
  "#fb7185", // pink
  "#a78bfa", // purple
];

export default function KindlePdfReader({
  url,
  token,
  title = "PDF",
  initialPage = 1,
  minZoom = 0.6,
  maxZoom = 2.5,
  userKey = null,
  storageScope = null,
  allowedPages = null, // e.g. [1, 2, "last"]
  previewMessage = "",
  onStateChange = null,
  onRequestUnlock = null,
  unlockLabel = "Unlock",
}) {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const touchRef = useRef({ startX: 0, startY: 0 });
  const pageWrapRef = useRef(null);

  const [numPages, setNumPages] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [pageInput, setPageInput] = useState(String(initialPage));
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(900);
  const [loadError, setLoadError] = useState(null);
  const [isAuthError, setIsAuthError] = useState(false);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState("");
  const [highlightMode, setHighlightMode] = useState(false);
  const [eraseMode, setEraseMode] = useState(false);
  const [highlightHex, setHighlightHex] = useState(HIGHLIGHT_COLORS[0]);
  const [highlights, setHighlights] = useState([]);
  const [draftHighlight, setDraftHighlight] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState("bookmarks"); // bookmarks | notes
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkLabel, setBookmarkLabel] = useState("");
  const [notes, setNotes] = useState([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [toolCursor, setToolCursor] = useState({ x: 0, y: 0, visible: false });
  const pageTextCacheRef = useRef(new Map());

  const storageMeta = useMemo(
    () => ({ url, storageScope, userKey }),
    [url, storageScope, userKey],
  );

  const computedAllowedPages = useMemo(() => {
    if (!allowedPages || !Array.isArray(allowedPages) || allowedPages.length === 0) return null;
    const resolved = allowedPages.flatMap((p) => {
      if (p === "last") return numPages ? [numPages] : [];
      return [p];
    });
    const nums = resolved
      .map((p) => (typeof p === "string" ? parseInt(p, 10) : p))
      .filter((p) => Number.isFinite(p));

    const max = numPages || Infinity;
    const unique = Array.from(new Set(nums.filter((p) => p >= 1 && p <= max)));
    unique.sort((a, b) => a - b);
    return unique.length ? unique : null;
  }, [allowedPages, numPages]);

  const isRestricted = !!computedAllowedPages;

  const coerceToAllowedPage = useCallback(
    (desired) => {
      const max = numPages || desired;
      const base = clamp(desired, 1, max);
      if (!computedAllowedPages) return base;
      if (computedAllowedPages.includes(base)) return base;

      let best = computedAllowedPages[0];
      let bestDist = Math.abs(best - base);
      for (const p of computedAllowedPages) {
        const dist = Math.abs(p - base);
        if (dist < bestDist || (dist === bestDist && p < best)) {
          best = p;
          bestDist = dist;
        }
      }
      return best;
    },
    [computedAllowedPages, numPages],
  );

  const getPrevPage = useCallback(
    (current) => {
      if (!computedAllowedPages) return Math.max(1, current - 1);
      const idx = computedAllowedPages.indexOf(current);
      if (idx <= 0) return current;
      return computedAllowedPages[idx - 1];
    },
    [computedAllowedPages],
  );

  const getNextPage = useCallback(
    (current) => {
      if (!computedAllowedPages) {
        if (!numPages) return current + 1;
        return Math.min(numPages, current + 1);
      }
      const idx = computedAllowedPages.indexOf(current);
      if (idx < 0) return computedAllowedPages[0];
      if (idx >= computedAllowedPages.length - 1) return current;
      return computedAllowedPages[idx + 1];
    },
    [computedAllowedPages, numPages],
  );

  const setPageWithInput = useCallback(
    (updater) => {
      setPage((prev) => {
        const desired = updater(prev);
        const next = coerceToAllowedPage(desired);
        setPageInput(String(next));
        return next;
      });
    },
    [coerceToAllowedPage],
  );

  useEffect(() => {
    if (!computedAllowedPages) return;
    setPageWithInput((p) => p);
  }, [computedAllowedPages, setPageWithInput]);

  useEffect(() => {
    const onFsChange = () => {
      const fsElement = document.fullscreenElement;
      setIsFullscreen(!!fsElement && wrapperRef.current && fsElement === wrapperRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const file = useMemo(() => {
    if (!url) return null;
    const resolvedUrl = normalizeUrl(url);
    return {
      url: resolvedUrl,
      httpHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    };
  }, [url, token]);

  const progress = useMemo(() => {
    if (!numPages) return 0;
    return Math.round((page / numPages) * 100);
  }, [page, numPages]);

  // Fit-to-width base and zoom multiplier
  const pageWidth = useMemo(() => {
    const padding = 64; // modal padding + safe space
    const maxReadable = 1100;
    const fit = Math.min(maxReadable, Math.max(320, containerWidth - padding));
    return Math.round(fit * zoom);
  }, [containerWidth, zoom]);

  const centerHorizontally = useCallback(() => {
    const node = containerRef.current;
    if (!node) return;
    const maxScrollLeft = node.scrollWidth - node.clientWidth;
    if (maxScrollLeft <= 0) {
      node.scrollLeft = 0;
      return;
    }
    node.scrollLeft = Math.max(0, Math.floor(maxScrollLeft / 2));
  }, []);

  // Keep PDF centered when zoom/page changes
  useEffect(() => {
    const id = setTimeout(centerHorizontally, 50);
    return () => clearTimeout(id);
  }, [centerHorizontally, pageWidth, page]);

  // Reset search cache/status when PDF changes
  useEffect(() => {
    pageTextCacheRef.current = new Map();
    setPdfDoc(null);
    setSearchStatus("");
    setSearching(false);
  }, [url]);

  useEffect(() => {
    if (!containerRef.current) return;
    const node = containerRef.current;
    const observer = new ResizeObserver((entries) => {
      const w = entries?.[0]?.contentRect?.width;
      if (w) setContainerWidth(w);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Restore last state per PDF
  useEffect(() => {
    if (!url) return;
    try {
      const raw = localStorage.getItem(stateKeyFor(storageMeta)) || localStorage.getItem(legacyStateKeyFor(url));
      if (!raw) {
        setPage(initialPage);
        setPageInput(String(initialPage));
        setZoom(1);
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed?.page) {
        const restored = Number(parsed.page);
        if (Number.isFinite(restored)) {
          setPage(restored);
          setPageInput(String(restored));
        }
      }
      if (parsed?.zoom) setZoom(clamp(parsed.zoom, minZoom, maxZoom));
    } catch {
      // ignore
    }
  }, [url, userKey, storageScope, initialPage, minZoom, maxZoom]);

  // Restore highlights
  useEffect(() => {
    if (!url) return;
    try {
      const raw = localStorage.getItem(highlightKeyFor(storageMeta)) || localStorage.getItem(legacyHighlightKeyFor(url));
      if (!raw) {
        setHighlights([]);
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setHighlights(parsed);
      else setHighlights([]);
    } catch {
      setHighlights([]);
    }
  }, [url, storageMeta]);

  // Restore bookmarks + notes
  useEffect(() => {
    if (!url) return;

    try {
      const raw = localStorage.getItem(bookmarkKeyFor(storageMeta));
      const parsed = raw ? JSON.parse(raw) : [];
      setBookmarks(Array.isArray(parsed) ? parsed : []);
    } catch {
      setBookmarks([]);
    }

    try {
      const raw = localStorage.getItem(notesKeyFor(storageMeta));
      const parsed = raw ? JSON.parse(raw) : [];
      setNotes(Array.isArray(parsed) ? parsed : []);
    } catch {
      setNotes([]);
    }
  }, [url, storageMeta]);

  // Persist state (lightweight Kindle-like resume)
  useEffect(() => {
    if (!url) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(
          stateKeyFor(storageMeta),
          JSON.stringify({ page, zoom, updatedAt: Date.now() }),
        );
      } catch {
        // ignore
      }
    }, 200);
    return () => clearTimeout(id);
  }, [url, page, zoom, storageMeta]);

  useEffect(() => {
    if (!url) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(highlightKeyFor(storageMeta), JSON.stringify(highlights));
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(id);
  }, [url, highlights, storageMeta]);

  useEffect(() => {
    if (!url) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(bookmarkKeyFor(storageMeta), JSON.stringify(bookmarks));
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(id);
  }, [url, bookmarks, storageMeta]);

  useEffect(() => {
    if (!url) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(notesKeyFor(storageMeta), JSON.stringify(notes));
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(id);
  }, [url, notes, storageMeta]);

  useEffect(() => {
    if (!onStateChange) return;
    const id = setTimeout(() => {
      try {
        onStateChange({ page, numPages, zoom, updatedAt: Date.now() });
      } catch {
        // ignore
      }
    }, 250);
    return () => clearTimeout(id);
  }, [page, numPages, zoom, onStateChange]);

  // Keyboard shortcuts: ←/→ page, +/- zoom, 0 reset zoom
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") setPageWithInput((p) => getPrevPage(p));
      if (e.key === "ArrowRight") setPageWithInput((p) => getNextPage(p));
      if (e.key === "+" || (e.key === "=" && e.ctrlKey)) setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), minZoom, maxZoom));
      if (e.key === "-" || (e.key === "_" && e.ctrlKey)) setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), minZoom, maxZoom));
      if (e.key === "0") setZoom(1);
      if (e.key === "h" || e.key === "H") {
        setHighlightMode((v) => !v);
        setEraseMode(false);
      }
      if (e.key === "e" || e.key === "E") {
        setEraseMode((v) => !v);
        setHighlightMode(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [getNextPage, getPrevPage, minZoom, maxZoom, setPageWithInput]);

  const goToPage = (next) => {
    if (!numPages) return;
    const nextPage = coerceToAllowedPage(next);
    setPage(nextPage);
    setPageInput(String(nextPage));
  };

  const addBookmark = () => {
    if (!numPages) return;
    const label = String(bookmarkLabel || "").trim() || `Page ${page}`;
    setBookmarks((prev) => {
      const exists = prev.some((b) => Number(b.page) === Number(page));
      const next = exists
        ? prev.map((b) => (Number(b.page) === Number(page) ? { ...b, label, updatedAt: Date.now() } : b))
        : [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
              page,
              label,
              createdAt: Date.now(),
            },
          ];
      return next.sort((a, b) => Number(a.page) - Number(b.page));
    });
    setBookmarkLabel("");
  };

  const currentNote = useMemo(
    () => notes.find((n) => Number(n.page) === Number(page)) || null,
    [notes, page],
  );

  useEffect(() => {
    setNoteDraft(currentNote?.text || "");
  }, [currentNote?.id]);

  const saveNote = () => {
    const text = String(noteDraft || "").trimEnd();
    if (!text.trim()) {
      if (currentNote) setNotes((prev) => prev.filter((n) => n.id !== currentNote.id));
      return;
    }
    if (currentNote) {
      setNotes((prev) =>
        prev.map((n) => (n.id === currentNote.id ? { ...n, text, updatedAt: Date.now() } : n)),
      );
      return;
    }
    setNotes((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        page,
        text,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ]);
  };

  const getPageText = async (pageNumber) => {
    if (!pdfDoc) return "";
    if (pageTextCacheRef.current.has(pageNumber)) return pageTextCacheRef.current.get(pageNumber);

    const p = await pdfDoc.getPage(pageNumber);
    const content = await p.getTextContent();
    const text = (content?.items || [])
      .map((it) => (typeof it?.str === "string" ? it.str : ""))
      .join(" ")
      .toLowerCase();

    pageTextCacheRef.current.set(pageNumber, text);
    return text;
  };

  const runSearch = async () => {
    const q = (searchInput || "").trim().toLowerCase();
    if (!q) {
      setSearchStatus("Type to search");
      return;
    }
    if (!pdfDoc || !numPages) {
      setSearchStatus("PDF not ready");
      return;
    }

    setSearching(true);
    setSearchStatus("Searching...");

    try {
      const candidates = computedAllowedPages || Array.from({ length: numPages }, (_, i) => i + 1);
      const startIdx = Math.max(0, candidates.indexOf(page));
      for (let offset = 0; offset < candidates.length; offset += 1) {
        const idx = (startIdx + offset) % candidates.length;
        const p = candidates[idx];
        const text = await getPageText(p);
        if (text.includes(q)) {
          setPageWithInput(() => p);
          setSearchStatus(`Found on page ${p}`);
          setSearching(false);
          return;
        }
      }
      setSearchStatus("Not found");
    } catch (err) {
      console.error("PDF search failed:", err);
      setSearchStatus("Search failed");
    } finally {
      setSearching(false);
    }
  };

  const getPointerPos = (evt) => {
    const node = pageWrapRef.current;
    if (!node) return null;
    const rect = node.getBoundingClientRect();
    const x = evt.clientX - rect.left;
    const y = evt.clientY - rect.top;
    return { x: clamp(x, 0, rect.width), y: clamp(y, 0, rect.height), rect };
  };

  const pageHighlights = useMemo(
    () => highlights.filter((h) => h.page === page),
    [highlights, page],
  );

  const clearPageHighlights = () => {
    setHighlights((prev) => prev.filter((h) => h.page !== page));
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore if not supported
    }
  };

  const prevDisabled = useMemo(() => {
    if (!computedAllowedPages) return page <= 1;
    return computedAllowedPages.indexOf(page) <= 0;
  }, [computedAllowedPages, page]);

  const nextDisabled = useMemo(() => {
    if (!computedAllowedPages) return !!numPages && page >= numPages;
    const idx = computedAllowedPages.indexOf(page);
    return idx < 0 || idx >= computedAllowedPages.length - 1;
  }, [computedAllowedPages, numPages, page]);

  return (

    <div ref={wrapperRef} className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 bg-white border-b border-gray-100 px-3 py-2 flex-shrink-0">
        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          onClick={() => setPageWithInput((p) => getPrevPage(p))}
          disabled={prevDisabled}
          title="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          onClick={() => setPageWithInput((p) => getNextPage(p))}
          disabled={nextDisabled}
          title="Next page"
        >
          <ChevronRight size={18} />
        </button>

        <div className="hidden sm:block text-sm font-semibold text-gray-900 truncate max-w-[260px] ml-1">
          {title}
        </div>

        <div className="flex items-center gap-2 ml-1">
          <input
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              const parsed = parseInt(pageInput, 10);
              if (!Number.isFinite(parsed)) return;
              goToPage(parsed);
            }}
            onBlur={() => {
              const parsed = parseInt(pageInput, 10);
              if (!Number.isFinite(parsed)) {
                setPageInput(String(page));
                return;
              }
              goToPage(parsed);
            }}
            className="w-16 px-2 py-1 rounded-lg border border-gray-200 text-sm font-semibold"
            inputMode="numeric"
          />
          <span className="text-sm text-gray-600">
            / {numPages || "..."}
          </span>
          <span className="hidden sm:inline text-xs text-gray-400 ml-2">
            {progress}% read
          </span>
        </div>

        <div className="flex-1" />

        {/* Search placeholder (future) */}
        <div className="hidden md:flex items-center gap-2 mr-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                runSearch();
              }}
              placeholder="Search in PDF"
              className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm w-56 bg-white"
            />
          </div>
          <button
            type="button"
            onClick={runSearch}
            disabled={searching}
            className="px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-semibold disabled:opacity-50"
            title="Search"
          >
            {searching ? "..." : "Go"}
          </button>
          {searchStatus ? <div className="text-xs text-gray-500 max-w-[160px] truncate">{searchStatus}</div> : null}
        </div>

        <button
          className={`p-2 rounded-lg border hover:bg-gray-50 ${
            sidebarOpen && sidebarTab === "bookmarks" ? "bg-gray-50 border-gray-300" : "border-gray-200"
          }`}
          onClick={() => {
            setSidebarOpen(true);
            setSidebarTab("bookmarks");
          }}
          title="Bookmarks"
        >
          <Bookmark size={18} />
        </button>

        <button
          className={`p-2 rounded-lg border hover:bg-gray-50 ${
            sidebarOpen && sidebarTab === "notes" ? "bg-gray-50 border-gray-300" : "border-gray-200"
          }`}
          onClick={() => {
            setSidebarOpen(true);
            setSidebarTab("notes");
          }}
          title="Notes"
        >
          <StickyNote size={18} />
        </button>

        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          onClick={() => setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), minZoom, maxZoom))}
          disabled={zoom <= minZoom}
          title="Zoom out"
        >
          <ZoomOut size={18} />
        </button>

        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
          onClick={() => setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), minZoom, maxZoom))}
          disabled={zoom >= maxZoom}
          title="Zoom in"
        >
          <ZoomIn size={18} />
        </button>

        <button
          className={`p-2 rounded-lg border hover:bg-gray-50 ${highlightMode ? "bg-yellow-50 border-yellow-300" : "border-gray-200"}`}
          onClick={() => {
            setHighlightMode((v) => !v);
            setEraseMode(false);
          }}
          title="Highlight mode (H)"
        >
          <Highlighter size={18} />
        </button>

        <button
          className={`p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-50 ${
            eraseMode ? "bg-red-50 border-red-300" : "border-gray-200"
          }`}
          onClick={() => {
            setEraseMode((v) => !v);
            setHighlightMode(true);
          }}
          disabled={!highlightMode}
          title="Erase highlights (E)"
        >
          <Eraser size={18} />
        </button>

        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
          onClick={toggleFullscreen}
          title="Fullscreen"
        >
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      {isRestricted && (
        <div className="bg-amber-50 border-b border-amber-100 px-3 py-2 flex items-center gap-3 flex-shrink-0">
          <div className="text-sm text-amber-900 font-semibold">Preview mode</div>
          <div className="text-xs text-amber-800 opacity-90 truncate">
            {previewMessage || (computedAllowedPages ? `Allowed pages: ${computedAllowedPages.join(", ")}` : "Limited pages")}
          </div>
          <div className="flex-1" />
          {typeof onRequestUnlock === "function" && (
            <button
              type="button"
              className="text-xs font-semibold text-amber-900 px-2 py-1 rounded-md border border-amber-200 hover:bg-amber-100"
              onClick={onRequestUnlock}
              title="Unlock full PDF"
            >
              {unlockLabel}
            </button>
          )}
          <button
            type="button"
            className="text-xs font-semibold text-amber-900 px-2 py-1 rounded-md border border-amber-200 hover:bg-amber-100"
            onClick={() => setSidebarOpen(true)}
            title="Open notes/bookmarks"
          >
            Notes / Bookmarks
          </button>
        </div>
      )}

      {/* Highlight controls */}
      {highlightMode && (
        <div className="bg-white border-b border-gray-100 px-3 py-2 flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            {HIGHLIGHT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setHighlightHex(c)}
                className="w-6 h-6 rounded-md border"
                style={{
                  background: c,
                  borderColor: highlightHex === c ? "#111827" : "#e5e7eb",
                }}
                title="Highlight color"
              />
            ))}
          </div>

          <div className="flex-1" />

          <button
            type="button"
            onClick={clearPageHighlights}
            disabled={pageHighlights.length === 0}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            title="Clear highlights (page)"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 flex min-h-0">
        <div ref={containerRef} className="flex-1 overflow-auto bg-gray-900 p-4 min-w-0">
        {!file?.url ? (
          <div className="text-white text-center py-16">No PDF URL</div>
        ) : (
          <Document
            file={file}
            onLoadSuccess={(pdf) => {
              const n = pdf?.numPages || null;
              setPdfDoc(pdf || null);
              setNumPages(n);
              setLoadError(null);
              setIsAuthError(false);
              setSearchStatus("");
              pageTextCacheRef.current = new Map();
              setPageWithInput((p) => {
                const next = n ? clamp(p, 1, n) : p;
                return next;
              });
            }}
            onLoadError={(err) => {
              const msg = err?.message || "Failed to load PDF";
              setLoadError(msg);
              setIsAuthError(/401|unauthorized/i.test(String(msg)));
            }}
            loading={
              <div className="flex flex-col items-center justify-center h-full text-white py-20">
                <Loader2 className="animate-spin mb-4" size={48} />
                Loading PDF...
              </div>
            }
          >
            {loadError ? (
              <div className="text-white text-center py-16">
                <div className="font-bold mb-2">
                  {isAuthError ? "Login required" : "Failed to load PDF"}
                </div>
                <div className="text-sm opacity-80">{loadError}</div>
                {isAuthError && typeof onRequestUnlock === "function" ? (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={onRequestUnlock}
                      className="px-4 py-2 rounded-xl bg-white text-gray-900 font-semibold hover:bg-gray-100"
                    >
                      {unlockLabel}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="w-full flex justify-center">
                <div
                  className="bg-white shadow inline-block"
                  onTouchStart={(e) => {
                    const t = e.touches?.[0];
                    if (!t) return;
                    touchRef.current = { startX: t.clientX, startY: t.clientY };
                  }}
                onTouchEnd={(e) => {
                  const t = e.changedTouches?.[0];
                  if (!t) return;
                  const dx = t.clientX - touchRef.current.startX;
                  const dy = t.clientY - touchRef.current.startY;
                  // Horizontal swipe to turn pages (avoid accidental vertical scroll)
                  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
                  if (dx < 0) setPageWithInput((p) => getNextPage(p));
                  if (dx > 0) setPageWithInput((p) => getPrevPage(p));
                }}
                >
                  <div
                    ref={pageWrapRef}
                    className={`relative mx-auto ${highlightMode ? "cursor-none select-none" : ""}`}
                    style={{ width: `${pageWidth}px` }}
                  >
                    <Page
                      pageNumber={page}
                      width={pageWidth}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      onRenderSuccess={centerHorizontally}
                      loading={
                        <div className="flex items-center justify-center py-10">
                          <Loader2 className="animate-spin text-gray-600" size={28} />
                        </div>
                      }
                    />

                  {/* Highlight overlay */}
                  <div
                    className="absolute inset-0 z-20"
                    style={{ touchAction: highlightMode ? "none" : "auto" }}
                    onPointerDown={(e) => {
                      if (!highlightMode) return;
                      if (eraseMode) return;
                      const pos = getPointerPos(e);
                      if (!pos) return;
                      setToolCursor({ x: pos.x, y: pos.y, visible: true });
                      e.preventDefault();
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      const { x, y, rect } = pos;
                      if (!rect.width || !rect.height) return;
                      setDraftHighlight({
                        startX: x,
                        startY: y,
                        rectW: rect.width,
                        rectH: rect.height,
                        x: x / rect.width,
                        y: y / rect.height,
                        w: 0,
                        h: 0,
                      });
                    }}
                    onPointerMove={(e) => {
                      const pos = getPointerPos(e);
                      if (!pos) return;
                      if (highlightMode) setToolCursor({ x: pos.x, y: pos.y, visible: true });
                      if (!highlightMode || !draftHighlight) return;
                      e.preventDefault();
                      const { x, y, rect } = pos;
                      const x1 = draftHighlight.startX;
                      const y1 = draftHighlight.startY;
                      const left = Math.min(x1, x);
                      const top = Math.min(y1, y);
                      const w = Math.abs(x - x1);
                      const h = Math.abs(y - y1);
                      if (!rect.width || !rect.height) return;
                      setDraftHighlight((prev) => ({
                        ...prev,
                        rectW: rect.width,
                        rectH: rect.height,
                        x: left / rect.width,
                        y: top / rect.height,
                        w: w / rect.width,
                        h: h / rect.height,
                      }));
                    }}
                    onPointerUp={() => {
                      if (!highlightMode || !draftHighlight) return;
                      const min = 6;
                      const wPx = draftHighlight.w * (draftHighlight.rectW || 0);
                      const hPx = draftHighlight.h * (draftHighlight.rectH || 0);
                      if (wPx >= min && hPx >= min) {
                        const rgb = (hex) => {
                          const clean = hex.replace("#", "");
                          const r = parseInt(clean.slice(0, 2), 16);
                          const g = parseInt(clean.slice(2, 4), 16);
                          const b = parseInt(clean.slice(4, 6), 16);
                          return { r, g, b };
                        };
                        const { r, g, b } = rgb(highlightHex);
                        setHighlights((prev) => [
                          ...prev,
                          {
                            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                            page,
                            x: draftHighlight.x,
                            y: draftHighlight.y,
                            w: draftHighlight.w,
                            h: draftHighlight.h,
                            color: `rgba(${r}, ${g}, ${b}, 0.35)`,
                            createdAt: Date.now(),
                          },
                        ]);
                      }
                      setDraftHighlight(null);
                    }}
                    onPointerCancel={() => setDraftHighlight(null)}
                    onPointerLeave={() => setToolCursor((p) => ({ ...p, visible: false }))}
                  >
                    {highlightMode && toolCursor.visible ? (
                      <div
                        className="absolute z-40 pointer-events-none"
                        style={{
                          left: `${toolCursor.x}px`,
                          top: `${toolCursor.y}px`,
                          transform: "translate(10px, -10px)",
                        }}
                      >
                        <div className="bg-white/90 rounded-full border border-gray-200 shadow-sm p-1">
                          {eraseMode ? (
                            <Eraser size={16} className="text-red-600" />
                          ) : (
                            <Pencil size={16} className="text-yellow-700" />
                          )}
                        </div>
                      </div>
                    ) : null}
                    {pageHighlights.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onPointerDown={(e) => {
                          if (!eraseMode) return;
                          e.preventDefault();
                          e.stopPropagation();
                          setHighlights((prev) => prev.filter((x) => x.id !== h.id));
                        }}
                        onClick={(e) => {
                          if (!eraseMode) return;
                          e.preventDefault();
                          e.stopPropagation();
                          setHighlights((prev) => prev.filter((x) => x.id !== h.id));
                        }}
                        className={`absolute rounded-sm ${eraseMode ? "cursor-pointer" : ""}`}
                        style={{
                          left: `${h.x * 100}%`,
                          top: `${h.y * 100}%`,
                          width: `${h.w * 100}%`,
                          height: `${h.h * 100}%`,
                          background: h.color,
                        }}
                        title={eraseMode ? "Click to erase" : "Turn on Erase to remove"}
                      />
                    ))}

                    {draftHighlight && (
                      <div
                        className="absolute rounded-sm z-30"
                        style={{
                          left: `${draftHighlight.x * 100}%`,
                          top: `${draftHighlight.y * 100}%`,
                          width: `${draftHighlight.w * 100}%`,
                          height: `${draftHighlight.h * 100}%`,
                          background: "rgba(250, 204, 21, 0.25)",
                          outline: "2px solid rgba(250, 204, 21, 0.55)",
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
              </div>
            )}
          </Document>
        )}
      </div>

      {sidebarOpen && (
        <div className="w-full sm:w-[360px] bg-white border-l border-gray-100 flex-shrink-0 flex flex-col">
          <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarTab("bookmarks")}
              className={`px-3 py-2 rounded-lg text-sm font-semibold border ${
                sidebarTab === "bookmarks" ? "bg-gray-50 border-gray-300" : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              Bookmarks
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("notes")}
              className={`px-3 py-2 rounded-lg text-sm font-semibold border ${
                sidebarTab === "notes" ? "bg-gray-50 border-gray-300" : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              Notes
            </button>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-semibold border border-gray-200 hover:bg-gray-50"
            >
              Close
            </button>
          </div>

          {sidebarTab === "bookmarks" ? (
            <div className="p-3 overflow-auto">
              <div className="flex items-center gap-2">
                <input
                  value={bookmarkLabel}
                  onChange={(e) => setBookmarkLabel(e.target.value)}
                  placeholder={`Label (default: Page ${page})`}
                  className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
                <button
                  type="button"
                  onClick={addBookmark}
                  disabled={!numPages}
                  className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm font-semibold disabled:opacity-50"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {bookmarks.length === 0 ? (
                  <div className="text-sm text-gray-500">No bookmarks yet.</div>
                ) : (
                  bookmarks.map((b) => (
                    <div key={b.id} className="flex items-center gap-2 border border-gray-100 rounded-xl p-2">
                      <button
                        type="button"
                        className="flex-1 text-left"
                        onClick={() => goToPage(Number(b.page))}
                        title="Go to bookmark"
                      >
                        <div className="text-sm font-semibold text-gray-900 truncate">{b.label || `Page ${b.page}`}</div>
                        <div className="text-xs text-gray-500">Page {b.page}</div>
                      </button>
                      <button
                        type="button"
                        className="px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold"
                        onClick={() => setBookmarks((prev) => prev.filter((x) => x.id !== b.id))}
                        title="Delete bookmark"
                      >
                        Del
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 overflow-auto">
              <div className="text-xs text-gray-500 mb-2">Note for page {page}</div>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full min-h-[120px] px-3 py-2 rounded-xl border border-gray-200 text-sm"
                placeholder="Write your note..."
              />
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={saveNote}
                  className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm font-semibold"
                >
                  Save
                </button>
                {currentNote ? (
                  <button
                    type="button"
                    onClick={() => setNotes((prev) => prev.filter((n) => n.id !== currentNote.id))}
                    className="px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm font-semibold"
                  >
                    Delete
                  </button>
                ) : null}
              </div>

              <div className="mt-4 border-t border-gray-100 pt-3">
                <div className="text-xs text-gray-500 mb-2">All notes</div>
                <div className="space-y-2">
                  {notes.length === 0 ? (
                    <div className="text-sm text-gray-500">No notes yet.</div>
                  ) : (
                    [...notes]
                      .slice()
                      .sort((a, b) => Number(a.page) - Number(b.page))
                      .map((n) => (
                        <div key={n.id} className="flex items-center gap-2 border border-gray-100 rounded-xl p-2">
                          <button
                            type="button"
                            className="flex-1 text-left"
                            onClick={() => goToPage(Number(n.page))}
                            title="Go to note page"
                          >
                            <div className="text-sm font-semibold text-gray-900">Page {n.page}</div>
                            <div className="text-xs text-gray-600">
                              {String(n.text || "").slice(0, 120)}
                              {String(n.text || "").length > 120 ? "..." : ""}
                            </div>
                          </button>
                          <button
                            type="button"
                            className="px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold"
                            onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}
                            title="Delete note"
                          >
                            Del
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
    </div>
  
  );
}
