import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2 } from "lucide-react";
import { toast } from "react-hot-toast";

const normalizeUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${base}${path}`;
};

export default function PdfIframeViewer({ url, token, title = "PDF" }) {
  const wrapperRef = useRef(null);

  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [blobUrl, setBlobUrl] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const resolvedUrl = useMemo(() => normalizeUrl(url), [url]);

  useEffect(() => {
    const onFsChange = () => {
      const fsElement = document.fullscreenElement;
      setIsFullscreen(!!fsElement && wrapperRef.current && fsElement === wrapperRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!resolvedUrl) return;
    const controller = new AbortController();

    setStatus("loading");
    setBlobUrl("");

    (async () => {
      try {
        const res = await fetch(resolvedUrl, {
          signal: controller.signal,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const nextBlobUrl = URL.createObjectURL(blob);
        setBlobUrl(nextBlobUrl);
        setStatus("ready");
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("PDF fetch failed:", err);
        setStatus("error");
      }
    })();

    return () => {
      controller.abort();
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
    };
  }, [resolvedUrl, token]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      toast.error("Fullscreen not available");
    }
  };

  return (
    <div ref={wrapperRef} className="h-full flex flex-col bg-gray-900">
      {/* Toolbar */}
      <div className="flex items-center gap-2 bg-white border-b border-gray-100 px-3 py-2 flex-shrink-0">
        <div className="text-sm font-semibold text-gray-900 truncate">{title}</div>
        <div className="flex-1" />

        <button
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
          onClick={toggleFullscreen}
          title="Fullscreen"
        >
          {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      {/* Viewer */}
      <div className="relative flex-1">
        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 text-white">
            <Loader2 className="w-10 h-10 animate-spin" />
            <div className="mt-3 text-sm opacity-90">Loading PDF…</div>
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-10 text-white p-6">
            <div className="font-bold mb-1">Failed to load PDF</div>
            <div className="text-sm opacity-80 text-center">
              If this PDF is protected, the viewer must fetch it with your login token.
            </div>
          </div>
        )}

        <iframe
          title={title}
          className="w-full h-full"
          src={blobUrl || "about:blank"}
          allow="fullscreen"
        />
      </div>
    </div>
  );
}
