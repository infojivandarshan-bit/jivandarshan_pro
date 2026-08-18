import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import api from '../../services/api';
import {
  Folder,
  Video,
  FileText,
  Plus,
  Trash2,
  Edit,
  ChevronRight,
  Search,
  Upload,
  X,
  FolderPlus,
  MoreVertical,
  Download,
  File,
  ChevronLeft,
  Loader2,
  Play,
  CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const API_URL = import.meta.env.VITE_API_URL;

const CHUNK_SIZE = 5 * 1024 * 1024;

const joinUrl = (base, path) => {
  if (!path) return base;
  const cleanBase = base.replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');
  return `${cleanBase}/${cleanPath}`;
};

const MediaLibrary = ({ type = 'video', onSelect }) => {
  // ── Common states ───────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);

  // ── PDF mode states ──
  const [pdfFiles, setPdfFiles] = useState([]);
  const [currentPdfPath, setCurrentPdfPath] = useState('/');

  // ── VIDEO mode states ──
  const [videoFolders, setVideoFolders] = useState([]);
  const [videosInFolder, setVideosInFolder] = useState([]);
  const [currentVideoFolderId, setCurrentVideoFolderId] = useState(null);

  // ── Upload form states ──
  const [newFileData, setNewFileData] = useState({
    title: '',
    description: '',
    files: [], // For PDFs: array of {file, lang}
    file: null, // For videos
    folder: '',
    thumbnail: null
  });
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [editMode, setEditMode] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);

  // ── Preview states ──
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const pdfInputRef = useRef(null);
  const pdfSelectedRef = useRef([]);
  const [pdfSelectedCount, setPdfSelectedCount] = useState(0);
  const [isVideoReady, setIsVideoReady] = useState(false);

  const isVideoMode = type === 'video';
  const endpoint = '/admin/pdf-library';

  const isSelectionMode = !!onSelect;

  // Get JWT token from localStorage (adjust if you store it differently)
  const token = localStorage.getItem('token') || '';

  // ─────────────────────────────────────────────────────────
  // Fetch data
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (isVideoMode) {
      if (currentVideoFolderId) {
        fetchVideosInFolder(currentVideoFolderId);
      } else {
        fetchVideoRootFolders();
      }
    } else {
      fetchPdfFiles();
    }
  }, [type, currentVideoFolderId, currentPdfPath]);

  const fetchVideoRootFolders = async () => {
    setLoading(true);
    try {
      const res = await api.get(`${API_URL}/api/v1/admin/folders`);
      setVideoFolders(res.data?.data || []);
      setVideosInFolder([]);
    } catch (err) {
      console.error('Failed to load video folders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVideosInFolder = async (folderId) => {
    setLoading(true);
    try {
      const res = await api.get(`${API_URL}/api/v1/admin/folders/${folderId}/videos`);
      setVideosInFolder(res.data?.data || []);
    } catch (err) {
      console.error('Failed to load videos in folder:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPdfFiles = async () => {
    setLoading(true);
    try {
      const response = await api.get(endpoint);
      setPdfFiles(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch PDFs:', error);
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // PDF folder logic
  // ─────────────────────────────────────────────────────────

  const { currentPdfFolders, currentPdfVisibleFiles } = useMemo(() => {
    if (isVideoMode) return { currentPdfFolders: [], currentPdfVisibleFiles: [] };

    const folders = new Set();
    const contentFiles = [];

    pdfFiles.forEach(file => {
      const folderPath = file.folder || '/';
      if (folderPath === currentPdfPath) {
        contentFiles.push(file);
      } else if (folderPath.startsWith(currentPdfPath === '/' ? '/' : currentPdfPath + '/')) {
        const remaining = folderPath.slice(currentPdfPath === '/' ? 1 : currentPdfPath.length + 1);
        const subFolder = remaining.split('/')[0];
        if (subFolder) folders.add(subFolder);
      }
    });

    const visible = contentFiles.filter(
      f => !f.title.includes('Folder Marker') && !(f.filename || '').includes('folder-marker')
    );

    let filtered = visible;
    if (searchTerm) {
      filtered = pdfFiles.filter(
        f =>
          f.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !f.title.includes('Folder Marker') &&
          !(f.filename || '').includes('folder-marker')
      );
    }

    return {
      currentPdfFolders: Array.from(folders).sort(),
      currentPdfVisibleFiles: searchTerm ? filtered : visible
    };
  }, [pdfFiles, currentPdfPath, searchTerm, isVideoMode]);

  const handlePdfFolderClick = folderName => {
    const newPath = currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`;
    setCurrentPdfPath(newPath);
  };

  const handlePdfBack = () => {
    if (currentPdfPath === '/') return;
    const parts = currentPdfPath.split('/').filter(Boolean);
    parts.pop();
    setCurrentPdfPath('/' + parts.join('/'));
  };

  // ─────────────────────────────────────────────────────────
  // Folder creation
  // ─────────────────────────────────────────────────────────

  const createFolder = async folderName => {
    if (!folderName.trim()) return false;
    setCreatingFolder(true);

    try {
      if (isVideoMode) {
        const response = await api.post(`${API_URL}/api/v1/admin/folders`, {
          name: folderName.trim(),
          parent: currentVideoFolderId || null
        });
        await fetchVideoRootFolders();
        if (response.data?._id) {
          setCurrentVideoFolderId(response.data._id);
        }
        return true;
      } else {
        // const formData = new FormData();
        // const minimalPdf = `%PDF-1.3\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n...`;
        // const dummyBlob = new Blob([minimalPdf], { type: 'application/pdf' });
        // const safeName = folderName.replace(/[^a-zA-Z0-9-_]/g, '_');
        // const dummyFilename = `folder-marker-${safeName}.pdf`;

        // formData.append('pdf', dummyBlob, dummyFilename);
        // formData.append('title', `Folder Marker: ${folderName} (do not delete)`);
        // formData.append('folder', currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`);

        // await api.post(endpoint, formData, {
        //   headers: { 'Content-Type': 'multipart/form-data' }
        // });

        await fetchPdfFiles();
        return true;
      }
    } catch (err) {
      console.error('Folder creation failed:', err);
      alert('Failed to create folder');
      return false;
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleCreateFolder = async e => {
    e.preventDefault();
    if (!newFolderName.trim()) {
      alert('Please enter a folder name');
      return;
    }

    const success = await createFolder(newFolderName);
    if (success) {
      if (!isVideoMode) handlePdfFolderClick(newFolderName);
      setNewFolderName('');
      setNewFolderDesc('');
      setShowNewFolderModal(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // Upload logic
  // ─────────────────────────────────────────────────────────

  const handleFileChange = e => {
    if (isVideoMode) {
      if (e.target.files?.[0]) {
        const file = e.target.files[0];
        setNewFileData(prev => ({
          ...prev,
          file,
          title: prev.title || file.name.split('.')[0]
        }));
      }
    } else {
      // PDFs: treat the input as source-of-truth (replace selection)
      const selectedFiles = Array.from(e.target.files || []).map(file => ({ file, lang: 'en' }));
      pdfSelectedRef.current = selectedFiles;
      setPdfSelectedCount(selectedFiles.length);
      setNewFileData(prev => ({
        ...prev,
        files: selectedFiles,
        title: prev.title || (selectedFiles[0] ? selectedFiles[0].file.name.split('.')[0] : '')
      }));
    }
  };

  const resetUploadForm = () => {
    setShowUploadModal(false);
    setEditMode(false);
    setEditingItemId(null);
    setUploading(false);
    setUploadProgress(0);
    setUploadStatus('idle');
    setThumbnailPreview(null);

    pdfSelectedRef.current = [];
    setPdfSelectedCount(0);
    if (pdfInputRef.current) {
      pdfInputRef.current.value = '';
    }

    setNewFileData({
      title: '',
      description: '',
      files: [],
      file: null,
      folder: '',
      thumbnail: null
    });
  };

  const handleDeletePdf = async (pdfId) => {
    if (!window.confirm('Are you sure you want to delete this PDF? This action cannot be undone.')) return;
    try {
      await api.delete(`${API_URL}/api/v1/admin/pdf-library/${pdfId}`);
      alert('PDF deleted successfully!');
      fetchPdfFiles();
    } catch (err) {
      console.error('Failed to delete PDF:', err);
      alert('Failed to delete PDF: ' + (err.response?.data?.message || err.message));
    }
  };

  const openEditModal = (file) => {
    setEditMode(true);
    setEditingItemId(file._id);
    setNewFileData({
      title: file.title || '',
      description: '',
      files: [], 
      existingFiles: file.languages || [], // Keep track of existing files for UI display
      file: null,
      folder: file.folder || '/',
      thumbnail: null
    });
    setThumbnailPreview(file.thumbnail ? joinUrl(API_URL, file.thumbnail) : null);
    setShowUploadModal(true);
  };

  const handleThumbnailChange = e => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setNewFileData(prev => ({ ...prev, thumbnail: file }));
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const uploadVideo = async () => {
    if (!newFileData.file) return;
    setUploading(true);
    setUploadStatus('uploading');
    setUploadProgress(0);

    const uploadId = uuidv4();
    const totalChunks = Math.ceil(newFileData.file.size / CHUNK_SIZE);

    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, newFileData.file.size);
        const chunk = newFileData.file.slice(start, end);

        const formData = new FormData();
        formData.append('chunk', chunk, `chunk-${i}`);
        formData.append('chunkIndex', i);
        formData.append('uploadId', uploadId);
        formData.append('totalChunks', totalChunks);
        formData.append('fileName', newFileData.file.name);

        await api.post(`${API_URL}/api/v1/admin/video-library/upload-chunk`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
      }

      setUploadStatus('processing');

      let thumbnailPath = null;
      if (newFileData.thumbnail) {
        const thumbForm = new FormData();
        thumbForm.append('thumbnail', newFileData.thumbnail);
        const thumbRes = await api.post(
          `${API_URL}/api/v1/admin/video-library/upload-thumbnail`,
          thumbForm,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        thumbnailPath = thumbRes.data.thumbnailPath;
      }

      await api.post(`${API_URL}/api/v1/admin/video-library/complete-upload`, {
        uploadId,
        fileName: newFileData.file.name,
        title: newFileData.title.trim(),
        description: newFileData.description || '',
        totalChunks,
        folderId: newFileData.folder || currentVideoFolderId || null,
        thumbnailPath
      });

      setUploadStatus('done');

      if (currentVideoFolderId) {
        await fetchVideosInFolder(currentVideoFolderId);
      } else {
        await fetchVideoRootFolders();
      }

      setTimeout(() => {
        setShowUploadModal(false);
        setNewFileData({ title: '', description: '', file: null, folder: '', thumbnail: null });
        setThumbnailPreview(null);
        setUploadProgress(0);
        setUploadStatus('idle');
      }, 2200);
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadStatus('error');
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const uploadLock = useRef(false);

  const handleUpload = async e => {
  e.preventDefault();

  if (uploadLock.current) return;
  uploadLock.current = true;

  try {
    if (isVideoMode) {
      if (!newFileData.file) return;
      await uploadVideo();
    } else {
      // PDF upload
      let selectedFileEntries = newFileData.files || [];
      if (selectedFileEntries.length === 0 && pdfSelectedRef.current?.length) {
        selectedFileEntries = pdfSelectedRef.current;
      }
      if (
        selectedFileEntries.length === 0 &&
        pdfInputRef.current?.files &&
        pdfInputRef.current.files.length > 0
      ) {
        selectedFileEntries = Array.from(pdfInputRef.current.files).map(file => ({
          file,
          lang: 'en',
        }));
      }

      if (selectedFileEntries.length === 0 && !editMode) {
        alert('Please select one or more PDF files before uploading.');
        return;
      }

      setUploading(true);
      setUploadStatus(editMode ? 'updating' : 'uploading');
      setUploadProgress(10);

      // Ensure all files have a language (default to English for missing values)
      const filesWithLang = selectedFileEntries.map(fileData => ({
        ...fileData,
        lang: fileData.lang || 'en'
      }));

      let thumbnailPath = null;
      if (newFileData.thumbnail) {
        const thumbForm = new FormData();
        thumbForm.append('thumbnail', newFileData.thumbnail);
        const thumbRes = await api.post(
          `${API_URL}/api/v1/admin/pdf-library/upload-thumbnail`,
          thumbForm,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        thumbnailPath = thumbRes.data.thumbnailPath;
      }

      const formData = new FormData();
      filesWithLang.forEach(fileData => {
        formData.append('pdfs', fileData.file);
      });
      formData.append('title', newFileData.title);
      formData.append('folder', currentPdfPath);
      formData.append('languages', JSON.stringify(filesWithLang.map(f => f.lang)));
      if (thumbnailPath) {
        formData.append('thumbnail', thumbnailPath);
      }

      if (editMode) {
        await api.put(`${API_URL}/api/v1/admin/pdf-library/${editingItemId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post(endpoint, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setUploadProgress(100);
      setUploadStatus('done');

      await fetchPdfFiles();
      alert('PDFs uploaded successfully!');
      resetUploadForm();
    }
  } catch (err) {
    console.error('Upload failed:', err);
    alert('Upload failed: ' + (err.response?.data?.message || err.message));
  } finally {
    setUploading(false);
    uploadLock.current = false; // ✅ RELEASE LOCK
  }
};


  // ─────────────────────────────────────────────────────────
  // Video player effect (FIXED VERSION)
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (
      !selectedVideo ||
      !videoRef.current ||
      selectedVideo.status !== 'completed' ||
      !selectedVideo.hlsPath ||
      selectedVideo.hlsPath === 'pending'
    ) {
      setIsVideoReady(false);
      return;
    }

    const token = localStorage.getItem('token') || '';
    let src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;
    
    // Append token to HLS URL
    if (token) {
        src += `${src.includes('?') ? '&' : '?'}token=${token}`;
    }

    console.log("HLS URL:", src);

    // ── This is the reliable way to add headers globally for all HLS requests ──
    const originalXhr = videojs.xhr;
    videojs.xhr = function(options, callback) {
      if (!options.headers) options.headers = {};
      if (token) options.headers['Authorization'] = `Bearer ${token}`;
      return originalXhr.call(this, options, callback);
    };

    // ── MANUALLY CREATE VIDEO ELEMENT to avoid React reconciliation conflicts ──
    const videoElement = document.createElement('video');
    videoElement.className = 'video-js vjs-big-play-centered vjs-fill w-full h-full';
    videoElement.playsInline = true;
    videoElement.crossOrigin = 'anonymous';
    
    // Clear container and append new video element
    videoRef.current.innerHTML = '';
    videoRef.current.appendChild(videoElement);

    const player = videojs(videoElement, {
      controls: true,
      autoplay: false,
      preload: 'auto',
      sources: [{ src, type: 'application/x-mpegURL' }]
    });

    playerRef.current = player;

    const onCanPlay = () => {
      console.log("Video can play → metadata loaded");
      setIsVideoReady(true);
    };

    player.on('canplay', onCanPlay);
    player.on('playing', () => setIsVideoReady(true));
    player.on('waiting', () => setIsVideoReady(false));

    return () => {
      // Restore original xhr on cleanup
      videojs.xhr = originalXhr;
      if (player) {
        player.dispose();
      }
      playerRef.current = null;
      setIsVideoReady(false);
    };
  }, [selectedVideo]);

  // ─────────────────────────────────────────────────────────
  // Render helpers
  // ─────────────────────────────────────────────────────────

  const showingVideoFolders = isVideoMode && !currentVideoFolderId;
  const showingVideos = isVideoMode && currentVideoFolderId;

  const getHoverLabel = () => (isSelectionMode ? 'Select' : 'Open');

  const handleItemClick = item => {
    // ── Normalize PDF items: if root url/filename is missing, use the first language ──
    let normalizedItem = item;
    if (!isVideoMode && item.languages && item.languages.length > 0) {
      normalizedItem = {
        ...item,
        url: item.url || item.languages[0].url,
        filename: item.filename || item.languages[0].filename,
      };
    }

    if (isSelectionMode) {
      onSelect(normalizedItem);
    } else {
      if (isVideoMode) {
        setSelectedVideo(item);
        if (!item.hlsPath) {
          alert('This video is still processing or has no playable format yet.');
        }
      } else {
        setSelectedPdf(normalizedItem);
        console.log("[PDF selected] Full item:", normalizedItem);
        console.log("[PDF selected] _id:", normalizedItem._id);
        console.log("[PDF selected] url:", normalizedItem.url);
        console.log("[PDF selected] filename:", normalizedItem.filename);
      }
    }
  };

  // ─────────────────────────────────────────────────────────
  // JSX
  // ─────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {(isVideoMode && currentVideoFolderId) || (!isVideoMode && currentPdfPath !== '/') ? (
            <button
              onClick={isVideoMode ? () => setCurrentVideoFolderId(null) : handlePdfBack}
              className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
          ) : null}

          <div className="flex flex-col">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">
              {isVideoMode ? (showingVideoFolders ? 'Video Folders' : 'Videos') : 'PDF Library'}
            </h3>
            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
              {isVideoMode
                ? showingVideos
                  ? videoFolders.find(f => f._id === currentVideoFolderId)?.name || '—'
                  : '/'
                : currentPdfPath}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search library..."
              className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none text-xs font-bold w-48 md:w-64 focus:border-indigo-400 transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all shadow-md shadow-gray-200"
          >
            <Upload size={14} strokeWidth={3} /> Upload
          </button>

          <button
            onClick={() => setShowNewFolderModal(true)}
            className="p-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-all"
            title="Create new folder"
          >
            <FolderPlus size={18} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
            <Loader2 className="animate-spin" size={40} />
            <p className="text-sm font-bold uppercase tracking-widest">
              {isVideoMode
                ? currentVideoFolderId
                  ? 'Loading videos...'
                  : 'Loading folders...'
                : 'Loading PDFs...'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {/* Video Folders */}
            {showingVideoFolders &&
              videoFolders
                .filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(folder => (
                  <motion.div
                    key={folder._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onDoubleClick={() => setCurrentVideoFolderId(folder._id)}
                    className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
                  >
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
                      <Folder size={32} fill="currentColor" fillOpacity={0.2} />
                    </div>
                    <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">
                      {folder.name}
                    </span>
                  </motion.div>
                ))}

            {/* Videos */}
            {showingVideos &&
              videosInFolder
                .filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(video => (
                  <motion.div
                    key={video._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
                    onClick={() => handleItemClick(video)}
                  >
                    <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm overflow-hidden">
                      {video.thumbnail ? (
                        <img src={joinUrl(API_URL, video.thumbnail)} alt={video.title} className="w-full h-full object-cover" />
                      ) : (
                        <Video size={30} />
                      )}
                    </div>
                    <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={video.title}>
                      {video.title}
                    </span>
                    {video.duration && (
                      <span className="text-[10px] font-bold text-gray-400 mt-1">
                        {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                      </span>
                    )}
                    <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
                      <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                        {getHoverLabel()}
                      </span>
                    </div>
                  </motion.div>
                ))}

            {/* PDF Folders */}
            {!isVideoMode &&
              currentPdfFolders.map(folder => (
                <motion.div
                  key={folder}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onDoubleClick={() => handlePdfFolderClick(folder)}
                  className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
                >
                  <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
                    <Folder size={32} fill="currentColor" fillOpacity={0.2} />
                  </div>
                  <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">{folder}</span>
                </motion.div>
              ))}

            {/* PDF Files */}
            {!isVideoMode &&
              currentPdfVisibleFiles.map(file => (
                <motion.div
                  key={file._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
                  onClick={() => handleItemClick(file)}
                >
                  <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm overflow-hidden">
                    {file.thumbnail ? (
                      <img src={joinUrl(API_URL, file.thumbnail)} alt={file.title} className="w-full h-full object-cover" />
                    ) : (
                      <FileText size={30} />
                    )}
                  </div>
                  <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={file.title}>
                    {file.title}
                  </span>
                  <div className="flex gap-1 mt-1">
                    {file.languages?.map(lang => (
                      <span key={lang.lang} className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full">
                        {lang.lang}
                      </span>
                    ))}
                  </div>
                  {!isSelectionMode && (
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEditModal(file); }}
                        className="p-1.5 bg-white text-blue-500 rounded-lg shadow hover:bg-blue-50 transition-all border border-gray-100"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeletePdf(file._id); }}
                        className="p-1.5 bg-white text-red-500 rounded-lg shadow hover:bg-red-50 transition-all border border-gray-100"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                  <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
                    <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                      {getHoverLabel()}
                    </span>
                  </div>
                </motion.div>
              ))}

            {((showingVideoFolders &&
              videoFolders.filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
                .length === 0) ||
              (showingVideos &&
                videosInFolder.filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
                  .length === 0) ||
              (!isVideoMode && currentPdfFolders.length === 0 && currentPdfVisibleFiles.length === 0)) && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300">
                <Search size={48} className="mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">No assets found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Folder Modal */}
      <AnimatePresence>
        {showNewFolderModal && (
          <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNewFolderModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
                  Create New {isVideoMode ? 'Video' : 'PDF'} Folder
                </h3>
                <button onClick={() => setShowNewFolderModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateFolder} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                    Folder Name
                  </label>
                  <input
                    autoFocus
                    required
                    type="text"
                    value={newFolderName}
                    onChange={e => setNewFolderName(e.target.value)}
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
                    placeholder={isVideoMode ? 'e.g. Product Demos 2025' : 'e.g. 2025 Campaigns'}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                    Description (optional)
                  </label>
                  <textarea
                    rows="3"
                    value={newFolderDesc}
                    onChange={e => setNewFolderDesc(e.target.value)}
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
                    placeholder="What's in this folder?"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowNewFolderModal(false)}
                    className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingFolder || !newFolderName.trim()}
                    className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                  >
                    {creatingFolder ? (
                      <>
                        <Loader2 className="animate-spin" size={16} /> Creating...
                      </>
                    ) : (
                      'Create Folder'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetUploadForm}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
                  {editMode ? 'Edit' : 'Upload'} {isVideoMode ? 'Video' : 'PDF'}
                </h3>
                <button onClick={resetUploadForm} className="p-2 text-gray-400 hover:text-gray-900">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUpload} className="space-y-6">
                {/* File */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                    {isVideoMode ? 'Video File' : (editMode ? 'Upload New PDF Files (Optional)' : 'PDF Files (Multiple Languages)')}
                  </label>
                  {isVideoMode ? (
                    <div className="relative group">
                      <input
                        type="file"
                        required
                        accept="video/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={handleFileChange}
                      />
                      <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
                        <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
                        <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
                          {newFileData.file ? newFileData.file.name : 'Click or drag video here'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="relative group">
                        <input
                          type="file"
                          required={!editMode}
                          multiple
                          accept=".pdf,application/pdf"
                          ref={pdfInputRef}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          onChange={handleFileChange}
                        />
                        <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
                          <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
                          <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
                            {pdfSelectedCount > 0 ? `${pdfSelectedCount} files selected` : 'Click or drag PDFs here'}
                          </span>
                        </div>
                      </div>
                      {/* Show existing files if in edit mode */}
                      {editMode && newFileData.existingFiles && newFileData.existingFiles.length > 0 && (
                        <div className="space-y-2 mt-4">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                            Currently Uploaded PDFs (Will remain unless new files are uploaded)
                          </label>
                          {newFileData.existingFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-4 p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                              <File className="text-indigo-500" size={20} />
                              <div className="flex-1 flex flex-col truncate">
                                <span className="text-sm font-bold text-gray-700 truncate">{file.filename}</span>
                                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                                  {file.lang === 'en' ? 'English' : file.lang === 'hi' ? 'Hindi' : 'Gujarati'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Language selection for newly selected files */}
                      {newFileData.files && newFileData.files.length > 0 && (
                        <div className="space-y-2 mt-4">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                            New File Languages
                          </label>
                          {newFileData.files.map((fileData, index) => (
                            <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                              <span className="text-sm font-bold text-gray-700 flex-1 truncate">
                                {fileData.file.name}
                              </span>
                              <select
                                required
                                value={fileData.lang}
                                onChange={e => {
                                  setNewFileData(prev => {
                                    const updatedFiles = [...(prev.files || [])];
                                    if (updatedFiles[index]) {
                                      updatedFiles[index] = { ...updatedFiles[index], lang: e.target.value };
                                    }
                                    pdfSelectedRef.current = updatedFiles;
                                    setPdfSelectedCount(updatedFiles.length);
                                    return { ...prev, files: updatedFiles };
                                  });
                                }}
                                className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400"
                              >
                                <option value="">Select Language</option>
                                <option value="en">English</option>
                                <option value="hi">Hindi</option>
                                <option value="gu">Gujarati</option>
                              </select>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
                    placeholder="Display name"
                    value={newFileData.title}
                    onChange={e => setNewFileData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                {/* Description - video only */}
                {isVideoMode && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                      Description
                    </label>
                    <textarea
                      rows="3"
                      className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
                      placeholder="What is this video about?"
                      value={newFileData.description}
                      onChange={e => setNewFileData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                )}

                {/* Folder - video only */}
                {isVideoMode && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                      Target Folder
                    </label>
                    <select
                      className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border border-transparent focus:border-indigo-400 transition-all appearance-none"
                      value={newFileData.folder || currentVideoFolderId || ''}
                      onChange={e => setNewFileData(prev => ({ ...prev, folder: e.target.value }))}
                    >
                      <option value="">Select folder...</option>
                      {videoFolders.map(f => (
                        <option key={f._id} value={f._id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Thumbnail */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                    Thumbnail (optional)
                  </label>
                  {!thumbnailPreview ? (
                    <div className="relative group">
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                        onChange={handleThumbnailChange}
                      />
                      <div className="w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
                        <Upload className="text-gray-400 group-hover:text-indigo-500" size={28} />
                        <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
                          Choose thumbnail
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-gray-200">
                      <img
                        src={thumbnailPreview}
                        alt="Thumbnail preview"
                        className="w-full h-40 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setNewFileData(prev => ({ ...prev, thumbnail: null }));
                          setThumbnailPreview(null);
                        }}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Progress */}
                {uploading && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="capitalize">{uploadStatus}...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>

                    {uploadStatus === 'processing' && (
                      <p className="text-xs text-amber-700 flex items-center gap-2">
                        <Loader2 className="animate-spin" size={14} />
                        Finalizing upload (HLS conversion may be running)...
                      </p>
                    )}

                    {uploadStatus === 'done' && (
                      <p className="text-xs text-green-700 flex items-center gap-2">
                        <CheckCircle size={14} />
                        Upload completed successfully!
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    uploading ||
                    (isVideoMode
                      ? (!editMode ? !newFileData.file : false)
                      : (!editMode && pdfSelectedCount === 0))
                  }
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 hover:bg-gray-800 transition-all"
                >
                  {uploading ? 'Uploading...' : 'Start Upload'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Video Preview Modal */}
      <AnimatePresence>
        {selectedVideo && !isSelectionMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-red-600/80 p-3 rounded-full transition-all text-white border border-white/30 backdrop-blur-md shadow-lg"
              >
                <X size={24} />
              </button>

              <div className="w-full h-full relative">
                {!isVideoReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 pointer-events-none">
                    <Loader2 className="animate-spin text-white" size={48} />
                    <p className="mt-4 text-white font-medium">Loading video...</p>
                  </div>
                )}

                <div
                  ref={videoRef}
                  className="w-full h-full"
                />
              </div>

              <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
                {selectedVideo.title}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Preview Modal */}
      <AnimatePresence>
        {selectedPdf && !isSelectionMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-6 backdrop-blur-xl"
            onClick={() => setSelectedPdf(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedPdf(null)}
                className="absolute top-4 right-4 z-50 bg-gray-900/80 hover:bg-red-600/90 p-3 rounded-full transition-all text-white shadow-lg"
              >
                <X size={24} />
              </button>

              <div className="w-full h-full pt-16 bg-gray-50 overflow-auto p-4">
                {(() => {
                  
                  const rawPath =
                    selectedPdf.path ||
                    selectedPdf.url ||
                    selectedPdf.filename ||
                    selectedPdf.filePath ||
                    selectedPdf.location ||
                    '';

                  const pdfUrl = joinUrl(API_URL, rawPath);
                    
                  console.log("Selected PDF full object:", selectedPdf);
                  console.log("Final PDF URL:", pdfUrl);

                  if (!pdfUrl || pdfUrl === API_URL) {
                    return (
                      <div className="flex items-center justify-center h-full text-red-600 font-medium p-8 text-center">
                        PDF path not found or invalid. Check console.
                      </div>
                    );
                  }

                  const token = localStorage.getItem('token') || '';
                  const authenticatedPdfUrl = (token && (pdfUrl.includes('/uploads/pdfs') || pdfUrl.includes('/uploads/videos'))) 
                    ? `${pdfUrl}${pdfUrl.includes('?') ? '&' : '?'}token=${token}` 
                    : pdfUrl;

                  return (
                    <Document
                      file={{
                        url: authenticatedPdfUrl,
                        httpHeaders: {
                          Authorization: token ? `Bearer ${token}` : '',
                        },
                      }}
                      onLoadSuccess={() => console.log('PDF loaded successfully!')}
                      onLoadError={(err) => {
                        console.error('PDF load error:', err);
                      }}
                      loading={
                        <div className="flex flex-col items-center justify-center h-full text-gray-600">
                          <Loader2 className="animate-spin mb-4" size={48} />
                          <p>Loading PDF... Please wait</p>
                        </div>
                      }
                      error={
                        <div className="flex flex-col items-center justify-center h-full text-red-600 p-8 text-center">
                          <p className="mb-4 text-lg font-medium">Failed to load PDF</p>
                          <p className="mb-6">It may be still processing or require authentication.</p>
                          <a
                            href={pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
                          >
                            <Download size={18} /> Download PDF
                          </a>
                        </div>
                      }
                    >
                      <Page
                        pageNumber={1}
                        width={Math.min(900, window.innerWidth - 120)}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  );
                })()}
              </div>

              <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
                {selectedPdf.title || 'PDF Preview'}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MediaLibrary;



// import React, { useState, useEffect, useMemo, useRef } from 'react';
// import { Document, Page, pdfjs } from 'react-pdf';
// import api from '../../services/api';
// import {
//   Folder,
//   Video,
//   FileText,
//   Plus,
//   Trash2,
//   ChevronRight,
//   Search,
//   Upload,
//   X,
//   FolderPlus,
//   MoreVertical,
//   Download,
//   File,
//   ChevronLeft,
//   Loader2,
//   Play,
//   CheckCircle
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { v4 as uuidv4 } from 'uuid';
// import videojs from 'video.js';
// import 'video.js/dist/video-js.css';

// pdfjs.GlobalWorkerOptions.workerSrc = new URL(
//   'pdfjs-dist/build/pdf.worker.min.mjs',
//   import.meta.url
// ).toString();

// const API_URL = import.meta.env.VITE_API_URL;

// const CHUNK_SIZE = 5 * 1024 * 1024;

// const joinUrl = (base, path) => {
//   if (!path) return base;
//   const cleanBase = base.replace(/\/+$/, '');
//   const cleanPath = path.replace(/^\/+/, '');
//   return `${cleanBase}/${cleanPath}`;
// };

// const MediaLibrary = ({ type = 'video', onSelect }) => {
//   // ── Common states ───────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);
//   const [showUploadModal, setShowUploadModal] = useState(false);
//   const [showNewFolderModal, setShowNewFolderModal] = useState(false);
//   const [newFolderName, setNewFolderName] = useState('');
//   const [newFolderDesc, setNewFolderDesc] = useState('');
//   const [creatingFolder, setCreatingFolder] = useState(false);

//   // ── PDF mode states ──
//   const [pdfFiles, setPdfFiles] = useState([]);
//   const [currentPdfPath, setCurrentPdfPath] = useState('/');

//   // ── VIDEO mode states ──
//   const [videoFolders, setVideoFolders] = useState([]);
//   const [videosInFolder, setVideosInFolder] = useState([]);
//   const [currentVideoFolderId, setCurrentVideoFolderId] = useState(null);

//   // ── Upload form states ──
//   const [newFileData, setNewFileData] = useState({
//     title: '',
//     description: '',
//     files: [], // For PDFs: array of {file, lang}
//     file: null, // For videos
//     folder: '',
//     thumbnail: null
//   });
//   const [thumbnailPreview, setThumbnailPreview] = useState(null);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [uploadStatus, setUploadStatus] = useState('idle');

//   // ── Preview states ──
//   const [selectedVideo, setSelectedVideo] = useState(null);
//   const [selectedPdf, setSelectedPdf] = useState(null);
//   const videoRef = useRef(null);
//   const playerRef = useRef(null);
//   const pdfInputRef = useRef(null);
//   const pdfSelectedRef = useRef([]);
//   const [pdfSelectedCount, setPdfSelectedCount] = useState(0);
//   const [isVideoReady, setIsVideoReady] = useState(false);

//   const isVideoMode = type === 'video';
//   const endpoint = '/admin/pdf-library';

//   const isSelectionMode = !!onSelect;

//   // Get JWT token from localStorage (adjust if you store it differently)
//   const token = localStorage.getItem('token') || '';

//   // ─────────────────────────────────────────────────────────
//   // Fetch data
//   // ─────────────────────────────────────────────────────────

//   useEffect(() => {
//     if (isVideoMode) {
//       if (currentVideoFolderId) {
//         fetchVideosInFolder(currentVideoFolderId);
//       } else {
//         fetchVideoRootFolders();
//       }
//     } else {
//       fetchPdfFiles();
//     }
//   }, [type, currentVideoFolderId, currentPdfPath]);

//   const fetchVideoRootFolders = async () => {
//     setLoading(true);
//     try {
//       const res = await api.get(`${API_URL}/api/v1/admin/folders`);
//       setVideoFolders(res.data?.data || []);
//       setVideosInFolder([]);
//     } catch (err) {
//       console.error('Failed to load video folders:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchVideosInFolder = async (folderId) => {
//     setLoading(true);
//     try {
//       const res = await api.get(`${API_URL}/api/v1/admin/folders/${folderId}/videos`);
//       setVideosInFolder(res.data?.data || []);
//     } catch (err) {
//       console.error('Failed to load videos in folder:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchPdfFiles = async () => {
//     setLoading(true);
//     try {
//       const response = await api.get(endpoint);
//       setPdfFiles(response.data.data || []);
//     } catch (error) {
//       console.error('Failed to fetch PDFs:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─────────────────────────────────────────────────────────
//   // PDF folder logic
//   // ─────────────────────────────────────────────────────────

//   const { currentPdfFolders, currentPdfVisibleFiles } = useMemo(() => {
//     if (isVideoMode) return { currentPdfFolders: [], currentPdfVisibleFiles: [] };

//     const folders = new Set();
//     const contentFiles = [];

//     pdfFiles.forEach(file => {
//       const folderPath = file.folder || '/';
//       if (folderPath === currentPdfPath) {
//         contentFiles.push(file);
//       } else if (folderPath.startsWith(currentPdfPath === '/' ? '/' : currentPdfPath + '/')) {
//         const remaining = folderPath.slice(currentPdfPath === '/' ? 1 : currentPdfPath.length + 1);
//         const subFolder = remaining.split('/')[0];
//         if (subFolder) folders.add(subFolder);
//       }
//     });

//     const visible = contentFiles.filter(
//       f => !f.title.includes('Folder Marker') && !(f.filename || '').includes('folder-marker')
//     );

//     let filtered = visible;
//     if (searchTerm) {
//       filtered = pdfFiles.filter(
//         f =>
//           f.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
//           !f.title.includes('Folder Marker') &&
//           !(f.filename || '').includes('folder-marker')
//       );
//     }

//     return {
//       currentPdfFolders: Array.from(folders).sort(),
//       currentPdfVisibleFiles: searchTerm ? filtered : visible
//     };
//   }, [pdfFiles, currentPdfPath, searchTerm, isVideoMode]);

//   const handlePdfFolderClick = folderName => {
//     const newPath = currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`;
//     setCurrentPdfPath(newPath);
//   };

//   const handlePdfBack = () => {
//     if (currentPdfPath === '/') return;
//     const parts = currentPdfPath.split('/').filter(Boolean);
//     parts.pop();
//     setCurrentPdfPath('/' + parts.join('/'));
//   };

//   // ─────────────────────────────────────────────────────────
//   // Folder creation
//   // ─────────────────────────────────────────────────────────

//   const createFolder = async folderName => {
//     if (!folderName.trim()) return false;
//     setCreatingFolder(true);

//     try {
//       if (isVideoMode) {
//         const response = await api.post(`${API_URL}/api/v1/admin/folders`, {
//           name: folderName.trim(),
//           parent: currentVideoFolderId || null
//         });
//         await fetchVideoRootFolders();
//         if (response.data?._id) {
//           setCurrentVideoFolderId(response.data._id);
//         }
//         return true;
//       } else {
//         // const formData = new FormData();
//         // const minimalPdf = `%PDF-1.3\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n...`;
//         // const dummyBlob = new Blob([minimalPdf], { type: 'application/pdf' });
//         // const safeName = folderName.replace(/[^a-zA-Z0-9-_]/g, '_');
//         // const dummyFilename = `folder-marker-${safeName}.pdf`;

//         // formData.append('pdf', dummyBlob, dummyFilename);
//         // formData.append('title', `Folder Marker: ${folderName} (do not delete)`);
//         // formData.append('folder', currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`);

//         // await api.post(endpoint, formData, {
//         //   headers: { 'Content-Type': 'multipart/form-data' }
//         // });

//         await fetchPdfFiles();
//         return true;
//       }
//     } catch (err) {
//       console.error('Folder creation failed:', err);
//       alert('Failed to create folder');
//       return false;
//     } finally {
//       setCreatingFolder(false);
//     }
//   };

//   const handleCreateFolder = async e => {
//     e.preventDefault();
//     if (!newFolderName.trim()) {
//       alert('Please enter a folder name');
//       return;
//     }

//     const success = await createFolder(newFolderName);
//     if (success) {
//       if (!isVideoMode) handlePdfFolderClick(newFolderName);
//       setNewFolderName('');
//       setNewFolderDesc('');
//       setShowNewFolderModal(false);
//     }
//   };

//   // ─────────────────────────────────────────────────────────
//   // Upload logic
//   // ─────────────────────────────────────────────────────────

//   const handleFileChange = e => {
//     if (isVideoMode) {
//       if (e.target.files?.[0]) {
//         const file = e.target.files[0];
//         setNewFileData(prev => ({
//           ...prev,
//           file,
//           title: prev.title || file.name.split('.')[0]
//         }));
//       }
//     } else {
//       // PDFs: treat the input as source-of-truth (replace selection)
//       const selectedFiles = Array.from(e.target.files || []).map(file => ({ file, lang: 'en' }));
//       pdfSelectedRef.current = selectedFiles;
//       setPdfSelectedCount(selectedFiles.length);
//       setNewFileData(prev => ({
//         ...prev,
//         files: selectedFiles,
//         title: prev.title || (selectedFiles[0] ? selectedFiles[0].file.name.split('.')[0] : '')
//       }));
//     }
//   };

//   const resetUploadForm = () => {
//     setShowUploadModal(false);
//     setUploading(false);
//     setUploadProgress(0);
//     setUploadStatus('idle');
//     setThumbnailPreview(null);

//     pdfSelectedRef.current = [];
//     setPdfSelectedCount(0);
//     if (pdfInputRef.current) {
//       pdfInputRef.current.value = '';
//     }

//     setNewFileData({
//       title: '',
//       description: '',
//       files: [],
//       file: null,
//       folder: '',
//       thumbnail: null
//     });
//   };

//   const handleThumbnailChange = e => {
//     if (e.target.files?.[0]) {
//       const file = e.target.files[0];
//       setNewFileData(prev => ({ ...prev, thumbnail: file }));
//       setThumbnailPreview(URL.createObjectURL(file));
//     }
//   };

//   const uploadVideo = async () => {
//     if (!newFileData.file) return;
//     setUploading(true);
//     setUploadStatus('uploading');
//     setUploadProgress(0);

//     const uploadId = uuidv4();
//     const totalChunks = Math.ceil(newFileData.file.size / CHUNK_SIZE);

//     try {
//       for (let i = 0; i < totalChunks; i++) {
//         const start = i * CHUNK_SIZE;
//         const end = Math.min(start + CHUNK_SIZE, newFileData.file.size);
//         const chunk = newFileData.file.slice(start, end);

//         const formData = new FormData();
//         formData.append('chunk', chunk, `chunk-${i}`);
//         formData.append('chunkIndex', i);
//         formData.append('uploadId', uploadId);
//         formData.append('totalChunks', totalChunks);
//         formData.append('fileName', newFileData.file.name);

//         await api.post(`${API_URL}/api/v1/admin/video-library/upload-chunk`, formData, {
//           headers: { 'Content-Type': 'multipart/form-data' }
//         });

//         setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
//       }

//       setUploadStatus('processing');

//       let thumbnailPath = null;
//       if (newFileData.thumbnail) {
//         const thumbForm = new FormData();
//         thumbForm.append('thumbnail', newFileData.thumbnail);
//         const thumbRes = await api.post(
//           `${API_URL}/api/v1/admin/video-library/upload-thumbnail`,
//           thumbForm,
//           { headers: { 'Content-Type': 'multipart/form-data' } }
//         );
//         thumbnailPath = thumbRes.data.thumbnailPath;
//       }

//       await api.post(`${API_URL}/api/v1/admin/video-library/complete-upload`, {
//         uploadId,
//         fileName: newFileData.file.name,
//         title: newFileData.title.trim(),
//         description: newFileData.description || '',
//         totalChunks,
//         folderId: newFileData.folder || currentVideoFolderId || null,
//         thumbnailPath
//       });

//       setUploadStatus('done');

//       if (currentVideoFolderId) {
//         await fetchVideosInFolder(currentVideoFolderId);
//       } else {
//         await fetchVideoRootFolders();
//       }

//       setTimeout(() => {
//         setShowUploadModal(false);
//         setNewFileData({ title: '', description: '', file: null, folder: '', thumbnail: null });
//         setThumbnailPreview(null);
//         setUploadProgress(0);
//         setUploadStatus('idle');
//       }, 2200);
//     } catch (err) {
//       console.error('Upload failed:', err);
//       setUploadStatus('error');
//       alert('Upload failed');
//     } finally {
//       setUploading(false);
//     }
//   };

//   const uploadLock = useRef(false);

//   const handleUpload = async e => {
//   e.preventDefault();

//   if (uploadLock.current) return;
//   uploadLock.current = true;

//   try {
//     if (isVideoMode) {
//       if (!newFileData.file) return;
//       await uploadVideo();
//     } else {
//       // PDF upload
//       let selectedFileEntries = newFileData.files || [];
//       if (selectedFileEntries.length === 0 && pdfSelectedRef.current?.length) {
//         selectedFileEntries = pdfSelectedRef.current;
//       }
//       if (
//         selectedFileEntries.length === 0 &&
//         pdfInputRef.current?.files &&
//         pdfInputRef.current.files.length > 0
//       ) {
//         selectedFileEntries = Array.from(pdfInputRef.current.files).map(file => ({
//           file,
//           lang: 'en',
//         }));
//       }

//       if (selectedFileEntries.length === 0) {
//         alert('Please select one or more PDF files before uploading.');
//         return;
//       }

//       setUploading(true);
//       setUploadStatus('uploading');
//       setUploadProgress(10);

//       // Ensure all files have a language (default to English for missing values)
//       const filesWithLang = selectedFileEntries.map(fileData => ({
//         ...fileData,
//         lang: fileData.lang || 'en'
//       }));

//       const formData = new FormData();
//       filesWithLang.forEach(fileData => {
//         formData.append('pdfs', fileData.file);
//       });
//       formData.append('title', newFileData.title);
//       formData.append('folder', currentPdfPath);
//       formData.append('languages', JSON.stringify(filesWithLang.map(f => f.lang)));

//       await api.post(endpoint, formData, {
//         headers: { 'Content-Type': 'multipart/form-data' }
//       });

//       setUploadProgress(100);
//       setUploadStatus('done');

//       await fetchPdfFiles();
//       alert('PDFs uploaded successfully!');
//       resetUploadForm();
//     }
//   } catch (err) {
//     console.error('Upload failed:', err);
//     alert('Upload failed: ' + (err.response?.data?.message || err.message));
//   } finally {
//     setUploading(false);
//     uploadLock.current = false; // ✅ RELEASE LOCK
//   }
// };


//   // ─────────────────────────────────────────────────────────
//   // Video player effect (FIXED VERSION)
//   // ─────────────────────────────────────────────────────────

//   useEffect(() => {
//     if (
//       !selectedVideo ||
//       !videoRef.current ||
//       selectedVideo.status !== 'completed' ||
//       !selectedVideo.hlsPath ||
//       selectedVideo.hlsPath === 'pending'
//     ) {
//       setIsVideoReady(false);
//       return;
//     }

//     const token = localStorage.getItem('token') || '';
//     let src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;
    
//     // Append token to HLS URL
//     if (token) {
//         src += `${src.includes('?') ? '&' : '?'}token=${token}`;
//     }

//     console.log("HLS URL:", src);

//     // ── This is the reliable way to add headers globally for all HLS requests ──
//     const originalXhr = videojs.xhr;
//     videojs.xhr = function(options, callback) {
//       if (!options.headers) options.headers = {};
//       if (token) options.headers['Authorization'] = `Bearer ${token}`;
//       return originalXhr.call(this, options, callback);
//     };

//     // ── MANUALLY CREATE VIDEO ELEMENT to avoid React reconciliation conflicts ──
//     const videoElement = document.createElement('video');
//     videoElement.className = 'video-js vjs-big-play-centered vjs-fill w-full h-full';
//     videoElement.playsInline = true;
//     videoElement.crossOrigin = 'anonymous';
    
//     // Clear container and append new video element
//     videoRef.current.innerHTML = '';
//     videoRef.current.appendChild(videoElement);

//     const player = videojs(videoElement, {
//       controls: true,
//       autoplay: false,
//       preload: 'auto',
//       sources: [{ src, type: 'application/x-mpegURL' }]
//     });

//     playerRef.current = player;

//     const onCanPlay = () => {
//       console.log("Video can play → metadata loaded");
//       setIsVideoReady(true);
//     };

//     player.on('canplay', onCanPlay);
//     player.on('playing', () => setIsVideoReady(true));
//     player.on('waiting', () => setIsVideoReady(false));

//     return () => {
//       // Restore original xhr on cleanup
//       videojs.xhr = originalXhr;
//       if (player) {
//         player.dispose();
//       }
//       playerRef.current = null;
//       setIsVideoReady(false);
//     };
//   }, [selectedVideo]);

//   // ─────────────────────────────────────────────────────────
//   // Render helpers
//   // ─────────────────────────────────────────────────────────

//   const showingVideoFolders = isVideoMode && !currentVideoFolderId;
//   const showingVideos = isVideoMode && currentVideoFolderId;

//   const getHoverLabel = () => (isSelectionMode ? 'Select' : 'Open');

//   const handleItemClick = item => {
//     // ── Normalize PDF items: if root url/filename is missing, use the first language ──
//     let normalizedItem = item;
//     if (!isVideoMode && item.languages && item.languages.length > 0) {
//       normalizedItem = {
//         ...item,
//         url: item.url || item.languages[0].url,
//         filename: item.filename || item.languages[0].filename,
//       };
//     }

//     if (isSelectionMode) {
//       onSelect(normalizedItem);
//     } else {
//       if (isVideoMode) {
//         setSelectedVideo(item);
//         if (!item.hlsPath) {
//           alert('This video is still processing or has no playable format yet.');
//         }
//       } else {
//         setSelectedPdf(normalizedItem);
//         console.log("[PDF selected] Full item:", normalizedItem);
//         console.log("[PDF selected] _id:", normalizedItem._id);
//         console.log("[PDF selected] url:", normalizedItem.url);
//         console.log("[PDF selected] filename:", normalizedItem.filename);
//       }
//     }
//   };

//   // ─────────────────────────────────────────────────────────
//   // JSX
//   // ─────────────────────────────────────────────────────────

//   return (
//     <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
//       {/* Header */}
//       <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
//         <div className="flex items-center gap-4">
//           {(isVideoMode && currentVideoFolderId) || (!isVideoMode && currentPdfPath !== '/') ? (
//             <button
//               onClick={isVideoMode ? () => setCurrentVideoFolderId(null) : handlePdfBack}
//               className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-600"
//             >
//               <ChevronLeft size={20} />
//             </button>
//           ) : null}

//           <div className="flex flex-col">
//             <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">
//               {isVideoMode ? (showingVideoFolders ? 'Video Folders' : 'Videos') : 'PDF Library'}
//             </h3>
//             <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
//               {isVideoMode
//                 ? showingVideos
//                   ? videoFolders.find(f => f._id === currentVideoFolderId)?.name || '—'
//                   : '/'
//                 : currentPdfPath}
//             </p>
//           </div>
//         </div>

//         <div className="flex items-center gap-3">
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
//             <input
//               type="text"
//               placeholder="Search library..."
//               className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none text-xs font-bold w-48 md:w-64 focus:border-indigo-400 transition-all"
//               value={searchTerm}
//               onChange={e => setSearchTerm(e.target.value)}
//             />
//           </div>

//           <button
//             onClick={() => setShowUploadModal(true)}
//             className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all shadow-md shadow-gray-200"
//           >
//             <Upload size={14} strokeWidth={3} /> Upload
//           </button>

//           <button
//             onClick={() => setShowNewFolderModal(true)}
//             className="p-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-all"
//             title="Create new folder"
//           >
//             <FolderPlus size={18} />
//           </button>
//         </div>
//       </div>

//       {/* Content */}
//       <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
//         {loading ? (
//           <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
//             <Loader2 className="animate-spin" size={40} />
//             <p className="text-sm font-bold uppercase tracking-widest">
//               {isVideoMode
//                 ? currentVideoFolderId
//                   ? 'Loading videos...'
//                   : 'Loading folders...'
//                 : 'Loading PDFs...'}
//             </p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
//             {/* Video Folders */}
//             {showingVideoFolders &&
//               videoFolders
//                 .filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
//                 .map(folder => (
//                   <motion.div
//                     key={folder._id}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     onDoubleClick={() => setCurrentVideoFolderId(folder._id)}
//                     className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
//                   >
//                     <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
//                       <Folder size={32} fill="currentColor" fillOpacity={0.2} />
//                     </div>
//                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">
//                       {folder.name}
//                     </span>
//                   </motion.div>
//                 ))}

//             {/* Videos */}
//             {showingVideos &&
//               videosInFolder
//                 .filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
//                 .map(video => (
//                   <motion.div
//                     key={video._id}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
//                     onClick={() => handleItemClick(video)}
//                   >
//                     <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
//                       <Video size={30} />
//                     </div>
//                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={video.title}>
//                       {video.title}
//                     </span>
//                     {video.duration && (
//                       <span className="text-[10px] font-bold text-gray-400 mt-1">
//                         {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
//                       </span>
//                     )}
//                     <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
//                       <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
//                         {getHoverLabel()}
//                       </span>
//                     </div>
//                   </motion.div>
//                 ))}

//             {/* PDF Folders */}
//             {!isVideoMode &&
//               currentPdfFolders.map(folder => (
//                 <motion.div
//                   key={folder}
//                   initial={{ opacity: 0, y: 10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   onDoubleClick={() => handlePdfFolderClick(folder)}
//                   className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
//                 >
//                   <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
//                     <Folder size={32} fill="currentColor" fillOpacity={0.2} />
//                   </div>
//                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">{folder}</span>
//                 </motion.div>
//               ))}

//             {/* PDF Files */}
//             {!isVideoMode &&
//               currentPdfVisibleFiles.map(file => (
//                 <motion.div
//                   key={file._id}
//                   initial={{ opacity: 0, y: 10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
//                   onClick={() => handleItemClick(file)}
//                 >
//                   <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
//                     <FileText size={30} />
//                   </div>
//                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={file.title}>
//                     {file.title}
//                   </span>
//                   <div className="flex gap-1 mt-1">
//                     {file.languages?.map(lang => (
//                       <span key={lang.lang} className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full">
//                         {lang.lang}
//                       </span>
//                     ))}
//                   </div>
//                   <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
//                     <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
//                       {getHoverLabel()}
//                     </span>
//                   </div>
//                 </motion.div>
//               ))}

//             {((showingVideoFolders &&
//               videoFolders.filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
//                 .length === 0) ||
//               (showingVideos &&
//                 videosInFolder.filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
//                   .length === 0) ||
//               (!isVideoMode && currentPdfFolders.length === 0 && currentPdfVisibleFiles.length === 0)) && (
//               <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300">
//                 <Search size={48} className="mb-4 opacity-20" />
//                 <p className="text-sm font-bold uppercase tracking-widest">No assets found</p>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* New Folder Modal */}
//       <AnimatePresence>
//         {showNewFolderModal && (
//           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={() => setShowNewFolderModal(false)}
//               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
//             />
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95, y: 20 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               exit={{ opacity: 0, scale: 0.95, y: 20 }}
//               className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-gray-100"
//             >
//               <div className="flex items-center justify-between mb-8">
//                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
//                   Create New {isVideoMode ? 'Video' : 'PDF'} Folder
//                 </h3>
//                 <button onClick={() => setShowNewFolderModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
//                   <X size={20} />
//                 </button>
//               </div>

//               <form onSubmit={handleCreateFolder} className="space-y-6">
//                 <div className="space-y-2">
//                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                     Folder Name
//                   </label>
//                   <input
//                     autoFocus
//                     required
//                     type="text"
//                     value={newFolderName}
//                     onChange={e => setNewFolderName(e.target.value)}
//                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
//                     placeholder={isVideoMode ? 'e.g. Product Demos 2025' : 'e.g. 2025 Campaigns'}
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                     Description (optional)
//                   </label>
//                   <textarea
//                     rows="3"
//                     value={newFolderDesc}
//                     onChange={e => setNewFolderDesc(e.target.value)}
//                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
//                     placeholder="What's in this folder?"
//                   />
//                 </div>

//                 <div className="flex gap-4">
//                   <button
//                     type="button"
//                     onClick={() => setShowNewFolderModal(false)}
//                     className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-200 transition-all"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={creatingFolder || !newFolderName.trim()}
//                     className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
//                   >
//                     {creatingFolder ? (
//                       <>
//                         <Loader2 className="animate-spin" size={16} /> Creating...
//                       </>
//                     ) : (
//                       'Create Folder'
//                     )}
//                   </button>
//                 </div>
//               </form>
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* Upload Modal */}
//       <AnimatePresence>
//         {showUploadModal && (
//           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={resetUploadForm}
//               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
//             />
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95, y: 20 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               exit={{ opacity: 0, scale: 0.95, y: 20 }}
//               className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
//             >
//               <div className="flex items-center justify-between mb-8">
//                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
//                   Upload {isVideoMode ? 'Video' : 'PDF'}
//                 </h3>
//                 <button onClick={resetUploadForm} className="p-2 text-gray-400 hover:text-gray-900">
//                   <X size={20} />
//                 </button>
//               </div>

//               <form onSubmit={handleUpload} className="space-y-6">
//                 {/* File */}
//                 <div className="space-y-2">
//                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                     {isVideoMode ? 'Video File' : 'PDF Files (Multiple Languages)'}
//                   </label>
//                   {isVideoMode ? (
//                     <div className="relative group">
//                       <input
//                         type="file"
//                         required
//                         accept="video/*"
//                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
//                         onChange={handleFileChange}
//                       />
//                       <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
//                         <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
//                         <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
//                           {newFileData.file ? newFileData.file.name : 'Click or drag video here'}
//                         </span>
//                       </div>
//                     </div>
//                   ) : (
//                     <div className="space-y-4">
//                       <div className="relative group">
//                         <input
//                           type="file"
//                           required
//                           multiple
//                           accept=".pdf,application/pdf"
//                           ref={pdfInputRef}
//                           className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
//                           onChange={handleFileChange}
//                         />
//                         <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
//                           <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
//                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
//                             {pdfSelectedCount > 0 ? `${pdfSelectedCount} files selected` : 'Click or drag PDFs here'}
//                           </span>
//                         </div>
//                       </div>
//                       {/* Language selection for each file */}
//                       {newFileData.files.map((fileData, index) => (
//                         <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
//                           <span className="text-sm font-bold text-gray-700 flex-1 truncate">
//                             {fileData.file.name}
//                           </span>
//                           <select
//                             required
//                             value={fileData.lang}
//                             onChange={e => {
//                               setNewFileData(prev => {
//                                 const updatedFiles = [...(prev.files || [])];
//                                 if (updatedFiles[index]) {
//                                   updatedFiles[index] = { ...updatedFiles[index], lang: e.target.value };
//                                 }
//                                 pdfSelectedRef.current = updatedFiles;
//                                 setPdfSelectedCount(updatedFiles.length);
//                                 return { ...prev, files: updatedFiles };
//                               });
//                             }}
//                             className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400"
//                           >
//                             <option value="">Select Language</option>
//                             <option value="en">English</option>
//                             <option value="hi">Hindi</option>
//                             <option value="gu">Gujarati</option>
//                           </select>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>

//                 {/* Title */}
//                 <div className="space-y-2">
//                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
//                   <input
//                     type="text"
//                     required
//                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
//                     placeholder="Display name"
//                     value={newFileData.title}
//                     onChange={e => setNewFileData(prev => ({ ...prev, title: e.target.value }))}
//                   />
//                 </div>

//                 {/* Description - video only */}
//                 {isVideoMode && (
//                   <div className="space-y-2">
//                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                       Description
//                     </label>
//                     <textarea
//                       rows="3"
//                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
//                       placeholder="What is this video about?"
//                       value={newFileData.description}
//                       onChange={e => setNewFileData(prev => ({ ...prev, description: e.target.value }))}
//                     />
//                   </div>
//                 )}

//                 {/* Folder - video only */}
//                 {isVideoMode && (
//                   <div className="space-y-2">
//                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                       Target Folder
//                     </label>
//                     <select
//                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border border-transparent focus:border-indigo-400 transition-all appearance-none"
//                       value={newFileData.folder || currentVideoFolderId || ''}
//                       onChange={e => setNewFileData(prev => ({ ...prev, folder: e.target.value }))}
//                     >
//                       <option value="">Select folder...</option>
//                       {videoFolders.map(f => (
//                         <option key={f._id} value={f._id}>
//                           {f.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 )}

//                 {/* Thumbnail - video only */}
//                 {isVideoMode && (
//                   <div className="space-y-2">
//                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                       Thumbnail (optional)
//                     </label>
//                     {!thumbnailPreview ? (
//                       <div className="relative group">
//                         <input
//                           type="file"
//                           accept="image/*"
//                           className="absolute inset-0 opacity-0 cursor-pointer z-10"
//                           onChange={handleThumbnailChange}
//                         />
//                         <div className="w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
//                           <Upload className="text-gray-400 group-hover:text-indigo-500" size={28} />
//                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
//                             Choose thumbnail
//                           </span>
//                         </div>
//                       </div>
//                     ) : (
//                       <div className="relative rounded-2xl overflow-hidden border border-gray-200">
//                         <img
//                           src={thumbnailPreview}
//                           alt="Thumbnail preview"
//                           className="w-full h-40 object-cover"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => {
//                             setNewFileData(prev => ({ ...prev, thumbnail: null }));
//                             setThumbnailPreview(null);
//                           }}
//                           className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow"
//                         >
//                           <X size={16} />
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Progress */}
//                 {uploading && (
//                   <div className="space-y-3 pt-2">
//                     <div className="flex justify-between text-xs font-bold">
//                       <span className="capitalize">{uploadStatus}...</span>
//                       <span>{uploadProgress}%</span>
//                     </div>
//                     <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
//                       <motion.div
//                         className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
//                         initial={{ width: 0 }}
//                         animate={{ width: `${uploadProgress}%` }}
//                         transition={{ duration: 0.4 }}
//                       />
//                     </div>

//                     {uploadStatus === 'processing' && (
//                       <p className="text-xs text-amber-700 flex items-center gap-2">
//                         <Loader2 className="animate-spin" size={14} />
//                         Finalizing upload (HLS conversion may be running)...
//                       </p>
//                     )}

//                     {uploadStatus === 'done' && (
//                       <p className="text-xs text-green-700 flex items-center gap-2">
//                         <CheckCircle size={14} />
//                         Upload completed successfully!
//                       </p>
//                     )}
//                   </div>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={
//                     uploading ||
//                     (isVideoMode
//                       ? !newFileData.file
//                       : pdfSelectedCount === 0)
//                   }
//                   className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 hover:bg-gray-800 transition-all"
//                 >
//                   {uploading ? 'Uploading...' : 'Start Upload'}
//                 </button>
//               </form>
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* Video Preview Modal */}
//       <AnimatePresence>
//         {selectedVideo && !isSelectionMode && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl"
//             onClick={() => setSelectedVideo(null)}
//           >
//             <motion.div
//               initial={{ scale: 0.9, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.9, opacity: 0 }}
//               className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
//               onClick={e => e.stopPropagation()}
//             >
//               <button
//                 onClick={() => setSelectedVideo(null)}
//                 className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-red-600/80 p-3 rounded-full transition-all text-white border border-white/30 backdrop-blur-md shadow-lg"
//               >
//                 <X size={24} />
//               </button>

//               <div className="w-full h-full relative">
//                 {!isVideoReady && (
//                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 pointer-events-none">
//                     <Loader2 className="animate-spin text-white" size={48} />
//                     <p className="mt-4 text-white font-medium">Loading video...</p>
//                   </div>
//                 )}

//                 <div
//                   ref={videoRef}
//                   className="w-full h-full"
//                 />
//               </div>

//               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
//                 {selectedVideo.title}
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* PDF Preview Modal */}
//       <AnimatePresence>
//         {selectedPdf && !isSelectionMode && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-6 backdrop-blur-xl"
//             onClick={() => setSelectedPdf(null)}
//           >
//             <motion.div
//               initial={{ scale: 0.92, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.92, opacity: 0 }}
//               className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
//               onClick={e => e.stopPropagation()}
//             >
//               <button
//                 onClick={() => setSelectedPdf(null)}
//                 className="absolute top-4 right-4 z-50 bg-gray-900/80 hover:bg-red-600/90 p-3 rounded-full transition-all text-white shadow-lg"
//               >
//                 <X size={24} />
//               </button>

//               <div className="w-full h-full pt-16 bg-gray-50 overflow-auto p-4">
//                 {(() => {
                  
//                   const rawPath =
//                     selectedPdf.path ||
//                     selectedPdf.url ||
//                     selectedPdf.filename ||
//                     selectedPdf.filePath ||
//                     selectedPdf.location ||
//                     '';

//                   const pdfUrl = joinUrl(API_URL, rawPath);
                    
//                   console.log("Selected PDF full object:", selectedPdf);
//                   console.log("Final PDF URL:", pdfUrl);

//                   if (!pdfUrl || pdfUrl === API_URL) {
//                     return (
//                       <div className="flex items-center justify-center h-full text-red-600 font-medium p-8 text-center">
//                         PDF path not found or invalid. Check console.
//                       </div>
//                     );
//                   }

//                   const token = localStorage.getItem('token') || '';
//                   const authenticatedPdfUrl = (token && (pdfUrl.includes('/uploads/pdfs') || pdfUrl.includes('/uploads/videos'))) 
//                     ? `${pdfUrl}${pdfUrl.includes('?') ? '&' : '?'}token=${token}` 
//                     : pdfUrl;

//                   return (
//                     <Document
//                       file={{
//                         url: authenticatedPdfUrl,
//                         httpHeaders: {
//                           Authorization: token ? `Bearer ${token}` : '',
//                         },
//                       }}
//                       onLoadSuccess={() => console.log('PDF loaded successfully!')}
//                       onLoadError={(err) => {
//                         console.error('PDF load error:', err);
//                       }}
//                       loading={
//                         <div className="flex flex-col items-center justify-center h-full text-gray-600">
//                           <Loader2 className="animate-spin mb-4" size={48} />
//                           <p>Loading PDF... Please wait</p>
//                         </div>
//                       }
//                       error={
//                         <div className="flex flex-col items-center justify-center h-full text-red-600 p-8 text-center">
//                           <p className="mb-4 text-lg font-medium">Failed to load PDF</p>
//                           <p className="mb-6">It may be still processing or require authentication.</p>
//                           <a
//                             href={pdfUrl}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
//                           >
//                             <Download size={18} /> Download PDF
//                           </a>
//                         </div>
//                       }
//                     >
//                       <Page
//                         pageNumber={1}
//                         width={Math.min(900, window.innerWidth - 120)}
//                         renderTextLayer={false}
//                         renderAnnotationLayer={false}
//                       />
//                     </Document>
//                   );
//                 })()}
//               </div>

//               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
//                 {selectedPdf.title || 'PDF Preview'}
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default MediaLibrary;




// // import React, { useState, useEffect, useMemo, useRef } from 'react';
// // import { Document, Page, pdfjs } from 'react-pdf';
// // import api from '../../services/api';
// // import {
// //   Folder,
// //   Video,
// //   FileText,
// //   Plus,
// //   Trash2,
// //   ChevronRight,
// //   Search,
// //   Upload,
// //   X,
// //   FolderPlus,
// //   MoreVertical,
// //   Download,
// //   File,
// //   ChevronLeft,
// //   Loader2,
// //   Play,
// //   CheckCircle
// // } from 'lucide-react';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import { v4 as uuidv4 } from 'uuid';
// // import videojs from 'video.js';
// // import 'video.js/dist/video-js.css';

// // pdfjs.GlobalWorkerOptions.workerSrc = new URL(
// //   'pdfjs-dist/build/pdf.worker.min.mjs',
// //   import.meta.url
// // ).toString();

// // const API_URL = import.meta.env.VITE_API_URL;

// // const CHUNK_SIZE = 5 * 1024 * 1024;

// // const joinUrl = (base, path) => {
// //   if (!path) return base;
// //   const cleanBase = base.replace(/\/+$/, '');
// //   const cleanPath = path.replace(/^\/+/, '');
// //   return `${cleanBase}/${cleanPath}`;
// // };

// // const MediaLibrary = ({ type = 'video', onSelect }) => {
// //   // ── Common states ───────────────────────────────────────
// //   const [loading, setLoading] = useState(true);
// //   const [searchTerm, setSearchTerm] = useState('');
// //   const [uploading, setUploading] = useState(false);
// //   const [showUploadModal, setShowUploadModal] = useState(false);
// //   const [showNewFolderModal, setShowNewFolderModal] = useState(false);
// //   const [newFolderName, setNewFolderName] = useState('');
// //   const [newFolderDesc, setNewFolderDesc] = useState('');
// //   const [creatingFolder, setCreatingFolder] = useState(false);

// //   // ── PDF mode states ──
// //   const [pdfFiles, setPdfFiles] = useState([]);
// //   const [currentPdfPath, setCurrentPdfPath] = useState('/');

// //   // ── VIDEO mode states ──
// //   const [videoFolders, setVideoFolders] = useState([]);
// //   const [videosInFolder, setVideosInFolder] = useState([]);
// //   const [currentVideoFolderId, setCurrentVideoFolderId] = useState(null);

// //   // ── Upload form states ──
// //   const [newFileData, setNewFileData] = useState({
// //     title: '',
// //     description: '',
// //     files: [], // For PDFs: array of {file, lang}
// //     file: null, // For videos
// //     folder: '',
// //     thumbnail: null
// //   });
// //   const [thumbnailPreview, setThumbnailPreview] = useState(null);
// //   const [uploadProgress, setUploadProgress] = useState(0);
// //   const [uploadStatus, setUploadStatus] = useState('idle');

// //   // ── Preview states ──
// //   const [selectedVideo, setSelectedVideo] = useState(null);
// //   const [selectedPdf, setSelectedPdf] = useState(null);
// //   const videoRef = useRef(null);
// //   const playerRef = useRef(null);
// //   const pdfInputRef = useRef(null);
// //   const pdfSelectedRef = useRef([]);
// //   const [pdfSelectedCount, setPdfSelectedCount] = useState(0);
// //   const [isVideoReady, setIsVideoReady] = useState(false);

// //   const isVideoMode = type === 'video';
// //   const endpoint = '/admin/pdf-library';

// //   const isSelectionMode = !!onSelect;

// //   // Get JWT token from localStorage (adjust if you store it differently)
// //   const token = localStorage.getItem('token') || '';

// //   // ─────────────────────────────────────────────────────────
// //   // Fetch data
// //   // ─────────────────────────────────────────────────────────

// //   useEffect(() => {
// //     if (isVideoMode) {
// //       if (currentVideoFolderId) {
// //         fetchVideosInFolder(currentVideoFolderId);
// //       } else {
// //         fetchVideoRootFolders();
// //       }
// //     } else {
// //       fetchPdfFiles();
// //     }
// //   }, [type, currentVideoFolderId, currentPdfPath]);

// //   const fetchVideoRootFolders = async () => {
// //     setLoading(true);
// //     try {
// //       const res = await api.get(`${API_URL}/api/v1/admin/folders`);
// //       setVideoFolders(res.data?.data || []);
// //       setVideosInFolder([]);
// //     } catch (err) {
// //       console.error('Failed to load video folders:', err);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchVideosInFolder = async (folderId) => {
// //     setLoading(true);
// //     try {
// //       const res = await api.get(`${API_URL}/api/v1/admin/folders/${folderId}/videos`);
// //       setVideosInFolder(res.data?.data || []);
// //     } catch (err) {
// //       console.error('Failed to load videos in folder:', err);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchPdfFiles = async () => {
// //     setLoading(true);
// //     try {
// //       const response = await api.get(endpoint);
// //       setPdfFiles(response.data.data || []);
// //     } catch (error) {
// //       console.error('Failed to fetch PDFs:', error);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // ─────────────────────────────────────────────────────────
// //   // PDF folder logic
// //   // ─────────────────────────────────────────────────────────

// //   const { currentPdfFolders, currentPdfVisibleFiles } = useMemo(() => {
// //     if (isVideoMode) return { currentPdfFolders: [], currentPdfVisibleFiles: [] };

// //     const folders = new Set();
// //     const contentFiles = [];

// //     pdfFiles.forEach(file => {
// //       const folderPath = file.folder || '/';
// //       if (folderPath === currentPdfPath) {
// //         contentFiles.push(file);
// //       } else if (folderPath.startsWith(currentPdfPath === '/' ? '/' : currentPdfPath + '/')) {
// //         const remaining = folderPath.slice(currentPdfPath === '/' ? 1 : currentPdfPath.length + 1);
// //         const subFolder = remaining.split('/')[0];
// //         if (subFolder) folders.add(subFolder);
// //       }
// //     });

// //     const visible = contentFiles.filter(
// //       f => !f.title.includes('Folder Marker') && !(f.filename || '').includes('folder-marker')
// //     );

// //     let filtered = visible;
// //     if (searchTerm) {
// //       filtered = pdfFiles.filter(
// //         f =>
// //           f.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
// //           !f.title.includes('Folder Marker') &&
// //           !(f.filename || '').includes('folder-marker')
// //       );
// //     }

// //     return {
// //       currentPdfFolders: Array.from(folders).sort(),
// //       currentPdfVisibleFiles: searchTerm ? filtered : visible
// //     };
// //   }, [pdfFiles, currentPdfPath, searchTerm, isVideoMode]);

// //   const handlePdfFolderClick = folderName => {
// //     const newPath = currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`;
// //     setCurrentPdfPath(newPath);
// //   };

// //   const handlePdfBack = () => {
// //     if (currentPdfPath === '/') return;
// //     const parts = currentPdfPath.split('/').filter(Boolean);
// //     parts.pop();
// //     setCurrentPdfPath('/' + parts.join('/'));
// //   };

// //   // ─────────────────────────────────────────────────────────
// //   // Folder creation
// //   // ─────────────────────────────────────────────────────────

// //   const createFolder = async folderName => {
// //     if (!folderName.trim()) return false;
// //     setCreatingFolder(true);

// //     try {
// //       if (isVideoMode) {
// //         const response = await api.post(`${API_URL}/api/v1/admin/folders`, {
// //           name: folderName.trim(),
// //           parent: currentVideoFolderId || null
// //         });
// //         await fetchVideoRootFolders();
// //         if (response.data?._id) {
// //           setCurrentVideoFolderId(response.data._id);
// //         }
// //         return true;
// //       } else {
// //         // const formData = new FormData();
// //         // const minimalPdf = `%PDF-1.3\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n...`;
// //         // const dummyBlob = new Blob([minimalPdf], { type: 'application/pdf' });
// //         // const safeName = folderName.replace(/[^a-zA-Z0-9-_]/g, '_');
// //         // const dummyFilename = `folder-marker-${safeName}.pdf`;

// //         // formData.append('pdf', dummyBlob, dummyFilename);
// //         // formData.append('title', `Folder Marker: ${folderName} (do not delete)`);
// //         // formData.append('folder', currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`);

// //         // await api.post(endpoint, formData, {
// //         //   headers: { 'Content-Type': 'multipart/form-data' }
// //         // });

// //         await fetchPdfFiles();
// //         return true;
// //       }
// //     } catch (err) {
// //       console.error('Folder creation failed:', err);
// //       alert('Failed to create folder');
// //       return false;
// //     } finally {
// //       setCreatingFolder(false);
// //     }
// //   };

// //   const handleCreateFolder = async e => {
// //     e.preventDefault();
// //     if (!newFolderName.trim()) {
// //       alert('Please enter a folder name');
// //       return;
// //     }

// //     const success = await createFolder(newFolderName);
// //     if (success) {
// //       if (!isVideoMode) handlePdfFolderClick(newFolderName);
// //       setNewFolderName('');
// //       setNewFolderDesc('');
// //       setShowNewFolderModal(false);
// //     }
// //   };

// //   // ─────────────────────────────────────────────────────────
// //   // Upload logic
// //   // ─────────────────────────────────────────────────────────

// //   const handleFileChange = e => {
// //     if (isVideoMode) {
// //       if (e.target.files?.[0]) {
// //         const file = e.target.files[0];
// //         setNewFileData(prev => ({
// //           ...prev,
// //           file,
// //           title: prev.title || file.name.split('.')[0]
// //         }));
// //       }
// //     } else {
// //       // PDFs: treat the input as source-of-truth (replace selection)
// //       const selectedFiles = Array.from(e.target.files || []).map(file => ({ file, lang: 'en' }));
// //       pdfSelectedRef.current = selectedFiles;
// //       setPdfSelectedCount(selectedFiles.length);
// //       setNewFileData(prev => ({
// //         ...prev,
// //         files: selectedFiles,
// //         title: prev.title || (selectedFiles[0] ? selectedFiles[0].file.name.split('.')[0] : '')
// //       }));
// //     }
// //   };

// //   const resetUploadForm = () => {
// //     setShowUploadModal(false);
// //     setUploading(false);
// //     setUploadProgress(0);
// //     setUploadStatus('idle');
// //     setThumbnailPreview(null);

// //     pdfSelectedRef.current = [];
// //     setPdfSelectedCount(0);
// //     if (pdfInputRef.current) {
// //       pdfInputRef.current.value = '';
// //     }

// //     setNewFileData({
// //       title: '',
// //       description: '',
// //       files: [],
// //       file: null,
// //       folder: '',
// //       thumbnail: null
// //     });
// //   };

// //   const handleThumbnailChange = e => {
// //     if (e.target.files?.[0]) {
// //       const file = e.target.files[0];
// //       setNewFileData(prev => ({ ...prev, thumbnail: file }));
// //       setThumbnailPreview(URL.createObjectURL(file));
// //     }
// //   };

// //   const uploadVideo = async () => {
// //     if (!newFileData.file) return;
// //     setUploading(true);
// //     setUploadStatus('uploading');
// //     setUploadProgress(0);

// //     const uploadId = uuidv4();
// //     const totalChunks = Math.ceil(newFileData.file.size / CHUNK_SIZE);

// //     try {
// //       for (let i = 0; i < totalChunks; i++) {
// //         const start = i * CHUNK_SIZE;
// //         const end = Math.min(start + CHUNK_SIZE, newFileData.file.size);
// //         const chunk = newFileData.file.slice(start, end);

// //         const formData = new FormData();
// //         formData.append('chunk', chunk, `chunk-${i}`);
// //         formData.append('chunkIndex', i);
// //         formData.append('uploadId', uploadId);
// //         formData.append('totalChunks', totalChunks);
// //         formData.append('fileName', newFileData.file.name);

// //         await api.post(`${API_URL}/api/v1/admin/video-library/upload-chunk`, formData, {
// //           headers: { 'Content-Type': 'multipart/form-data' }
// //         });

// //         setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
// //       }

// //       setUploadStatus('processing');

// //       let thumbnailPath = null;
// //       if (newFileData.thumbnail) {
// //         const thumbForm = new FormData();
// //         thumbForm.append('thumbnail', newFileData.thumbnail);
// //         const thumbRes = await api.post(
// //           `${API_URL}/api/v1/admin/video-library/upload-thumbnail`,
// //           thumbForm,
// //           { headers: { 'Content-Type': 'multipart/form-data' } }
// //         );
// //         thumbnailPath = thumbRes.data.thumbnailPath;
// //       }

// //       await api.post(`${API_URL}/api/v1/admin/video-library/complete-upload`, {
// //         uploadId,
// //         fileName: newFileData.file.name,
// //         title: newFileData.title.trim(),
// //         description: newFileData.description || '',
// //         totalChunks,
// //         folderId: newFileData.folder || currentVideoFolderId || null,
// //         thumbnailPath
// //       });

// //       setUploadStatus('done');

// //       if (currentVideoFolderId) {
// //         await fetchVideosInFolder(currentVideoFolderId);
// //       } else {
// //         await fetchVideoRootFolders();
// //       }

// //       setTimeout(() => {
// //         setShowUploadModal(false);
// //         setNewFileData({ title: '', description: '', file: null, folder: '', thumbnail: null });
// //         setThumbnailPreview(null);
// //         setUploadProgress(0);
// //         setUploadStatus('idle');
// //       }, 2200);
// //     } catch (err) {
// //       console.error('Upload failed:', err);
// //       setUploadStatus('error');
// //       alert('Upload failed');
// //     } finally {
// //       setUploading(false);
// //     }
// //   };

// //   const uploadLock = useRef(false);

// //   const handleUpload = async e => {
// //   e.preventDefault();

// //   if (uploadLock.current) return;
// //   uploadLock.current = true;

// //   try {
// //     if (isVideoMode) {
// //       if (!newFileData.file) return;
// //       await uploadVideo();
// //     } else {
// //       // PDF upload
// //       let selectedFileEntries = newFileData.files || [];
// //       if (selectedFileEntries.length === 0 && pdfSelectedRef.current?.length) {
// //         selectedFileEntries = pdfSelectedRef.current;
// //       }
// //       if (
// //         selectedFileEntries.length === 0 &&
// //         pdfInputRef.current?.files &&
// //         pdfInputRef.current.files.length > 0
// //       ) {
// //         selectedFileEntries = Array.from(pdfInputRef.current.files).map(file => ({
// //           file,
// //           lang: 'en',
// //         }));
// //       }

// //       if (selectedFileEntries.length === 0) {
// //         alert('Please select one or more PDF files before uploading.');
// //         return;
// //       }

// //       setUploading(true);
// //       setUploadStatus('uploading');
// //       setUploadProgress(10);

// //       // Ensure all files have a language (default to English for missing values)
// //       const filesWithLang = selectedFileEntries.map(fileData => ({
// //         ...fileData,
// //         lang: fileData.lang || 'en'
// //       }));

// //       const formData = new FormData();
// //       filesWithLang.forEach(fileData => {
// //         formData.append('pdfs', fileData.file);
// //       });
// //       formData.append('title', newFileData.title);
// //       formData.append('folder', currentPdfPath);
// //       formData.append('languages', JSON.stringify(filesWithLang.map(f => f.lang)));

// //       await api.post(endpoint, formData, {
// //         headers: { 'Content-Type': 'multipart/form-data' }
// //       });

// //       setUploadProgress(100);
// //       setUploadStatus('done');

// //       await fetchPdfFiles();
// //       alert('PDFs uploaded successfully!');
// //       resetUploadForm();
// //     }
// //   } catch (err) {
// //     console.error('Upload failed:', err);
// //     alert('Upload failed: ' + (err.response?.data?.message || err.message));
// //   } finally {
// //     setUploading(false);
// //     uploadLock.current = false; // ✅ RELEASE LOCK
// //   }
// // };


// //   // ─────────────────────────────────────────────────────────
// //   // Video player effect (FIXED VERSION)
// //   // ─────────────────────────────────────────────────────────

// //   useEffect(() => {
// //     if (
// //       !selectedVideo ||
// //       !videoRef.current ||
// //       selectedVideo.status !== 'completed' ||
// //       !selectedVideo.hlsPath ||
// //       selectedVideo.hlsPath === 'pending'
// //     ) {
// //       setIsVideoReady(false);
// //       return;
// //     }

// //     const token = localStorage.getItem('token') || '';
// //     const src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;

// //     console.log("HLS URL:", src);

// //     // ── This is the reliable way to add headers globally for all HLS requests ──
// //     const originalXhr = videojs.xhr;
// //     videojs.xhr = function(options, callback) {
// //       if (!options.headers) options.headers = {};
// //       if (token) options.headers['Authorization'] = `Bearer ${token}`;
// //       return originalXhr.call(this, options, callback);
// //     };

// //     // ── MANUALLY CREATE VIDEO ELEMENT to avoid React reconciliation conflicts ──
// //     const videoElement = document.createElement('video');
// //     videoElement.className = 'video-js vjs-big-play-centered vjs-fill w-full h-full';
// //     videoElement.playsInline = true;
// //     videoElement.crossOrigin = 'anonymous';
    
// //     // Clear container and append new video element
// //     videoRef.current.innerHTML = '';
// //     videoRef.current.appendChild(videoElement);

// //     const player = videojs(videoElement, {
// //       controls: true,
// //       autoplay: false,
// //       preload: 'auto',
// //       sources: [{ src, type: 'application/x-mpegURL' }]
// //     });

// //     playerRef.current = player;

// //     const onCanPlay = () => {
// //       console.log("Video can play → metadata loaded");
// //       setIsVideoReady(true);
// //     };

// //     player.on('canplay', onCanPlay);
// //     player.on('playing', () => setIsVideoReady(true));
// //     player.on('waiting', () => setIsVideoReady(false));

// //     return () => {
// //       // Restore original xhr on cleanup
// //       videojs.xhr = originalXhr;
// //       if (player) {
// //         player.dispose();
// //       }
// //       playerRef.current = null;
// //       setIsVideoReady(false);
// //     };
// //   }, [selectedVideo]);

// //   // ─────────────────────────────────────────────────────────
// //   // Render helpers
// //   // ─────────────────────────────────────────────────────────

// //   const showingVideoFolders = isVideoMode && !currentVideoFolderId;
// //   const showingVideos = isVideoMode && currentVideoFolderId;

// //   const getHoverLabel = () => (isSelectionMode ? 'Select' : 'Open');

// //   const handleItemClick = item => {
// //     // ── Normalize PDF items: if root url/filename is missing, use the first language ──
// //     let normalizedItem = item;
// //     if (!isVideoMode && item.languages && item.languages.length > 0) {
// //       normalizedItem = {
// //         ...item,
// //         url: item.url || item.languages[0].url,
// //         filename: item.filename || item.languages[0].filename,
// //       };
// //     }

// //     if (isSelectionMode) {
// //       onSelect(normalizedItem);
// //     } else {
// //       if (isVideoMode) {
// //         setSelectedVideo(item);
// //         if (!item.hlsPath) {
// //           alert('This video is still processing or has no playable format yet.');
// //         }
// //       } else {
// //         setSelectedPdf(normalizedItem);
// //         console.log("[PDF selected] Full item:", normalizedItem);
// //         console.log("[PDF selected] _id:", normalizedItem._id);
// //         console.log("[PDF selected] url:", normalizedItem.url);
// //         console.log("[PDF selected] filename:", normalizedItem.filename);
// //       }
// //     }
// //   };

// //   // ─────────────────────────────────────────────────────────
// //   // JSX
// //   // ─────────────────────────────────────────────────────────

// //   return (
// //     <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
// //       {/* Header */}
// //       <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
// //         <div className="flex items-center gap-4">
// //           {(isVideoMode && currentVideoFolderId) || (!isVideoMode && currentPdfPath !== '/') ? (
// //             <button
// //               onClick={isVideoMode ? () => setCurrentVideoFolderId(null) : handlePdfBack}
// //               className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-600"
// //             >
// //               <ChevronLeft size={20} />
// //             </button>
// //           ) : null}

// //           <div className="flex flex-col">
// //             <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">
// //               {isVideoMode ? (showingVideoFolders ? 'Video Folders' : 'Videos') : 'PDF Library'}
// //             </h3>
// //             <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
// //               {isVideoMode
// //                 ? showingVideos
// //                   ? videoFolders.find(f => f._id === currentVideoFolderId)?.name || '—'
// //                   : '/'
// //                 : currentPdfPath}
// //             </p>
// //           </div>
// //         </div>

// //         <div className="flex items-center gap-3">
// //           <div className="relative">
// //             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
// //             <input
// //               type="text"
// //               placeholder="Search library..."
// //               className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none text-xs font-bold w-48 md:w-64 focus:border-indigo-400 transition-all"
// //               value={searchTerm}
// //               onChange={e => setSearchTerm(e.target.value)}
// //             />
// //           </div>

// //           <button
// //             onClick={() => setShowUploadModal(true)}
// //             className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all shadow-md shadow-gray-200"
// //           >
// //             <Upload size={14} strokeWidth={3} /> Upload
// //           </button>

// //           <button
// //             onClick={() => setShowNewFolderModal(true)}
// //             className="p-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-all"
// //             title="Create new folder"
// //           >
// //             <FolderPlus size={18} />
// //           </button>
// //         </div>
// //       </div>

// //       {/* Content */}
// //       <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
// //         {loading ? (
// //           <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
// //             <Loader2 className="animate-spin" size={40} />
// //             <p className="text-sm font-bold uppercase tracking-widest">
// //               {isVideoMode
// //                 ? currentVideoFolderId
// //                   ? 'Loading videos...'
// //                   : 'Loading folders...'
// //                 : 'Loading PDFs...'}
// //             </p>
// //           </div>
// //         ) : (
// //           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
// //             {/* Video Folders */}
// //             {showingVideoFolders &&
// //               videoFolders
// //                 .filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
// //                 .map(folder => (
// //                   <motion.div
// //                     key={folder._id}
// //                     initial={{ opacity: 0, y: 10 }}
// //                     animate={{ opacity: 1, y: 0 }}
// //                     onDoubleClick={() => setCurrentVideoFolderId(folder._id)}
// //                     className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// //                   >
// //                     <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// //                       <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// //                     </div>
// //                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">
// //                       {folder.name}
// //                     </span>
// //                   </motion.div>
// //                 ))}

// //             {/* Videos */}
// //             {showingVideos &&
// //               videosInFolder
// //                 .filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
// //                 .map(video => (
// //                   <motion.div
// //                     key={video._id}
// //                     initial={{ opacity: 0, y: 10 }}
// //                     animate={{ opacity: 1, y: 0 }}
// //                     className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// //                     onClick={() => handleItemClick(video)}
// //                   >
// //                     <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// //                       <Video size={30} />
// //                     </div>
// //                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={video.title}>
// //                       {video.title}
// //                     </span>
// //                     {video.duration && (
// //                       <span className="text-[10px] font-bold text-gray-400 mt-1">
// //                         {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
// //                       </span>
// //                     )}
// //                     <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// //                       <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// //                         {getHoverLabel()}
// //                       </span>
// //                     </div>
// //                   </motion.div>
// //                 ))}

// //             {/* PDF Folders */}
// //             {!isVideoMode &&
// //               currentPdfFolders.map(folder => (
// //                 <motion.div
// //                   key={folder}
// //                   initial={{ opacity: 0, y: 10 }}
// //                   animate={{ opacity: 1, y: 0 }}
// //                   onDoubleClick={() => handlePdfFolderClick(folder)}
// //                   className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// //                 >
// //                   <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// //                     <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// //                   </div>
// //                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">{folder}</span>
// //                 </motion.div>
// //               ))}

// //             {/* PDF Files */}
// //             {!isVideoMode &&
// //               currentPdfVisibleFiles.map(file => (
// //                 <motion.div
// //                   key={file._id}
// //                   initial={{ opacity: 0, y: 10 }}
// //                   animate={{ opacity: 1, y: 0 }}
// //                   className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// //                   onClick={() => handleItemClick(file)}
// //                 >
// //                   <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// //                     <FileText size={30} />
// //                   </div>
// //                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={file.title}>
// //                     {file.title}
// //                   </span>
// //                   <div className="flex gap-1 mt-1">
// //                     {file.languages?.map(lang => (
// //                       <span key={lang.lang} className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full">
// //                         {lang.lang}
// //                       </span>
// //                     ))}
// //                   </div>
// //                   <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// //                     <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// //                       {getHoverLabel()}
// //                     </span>
// //                   </div>
// //                 </motion.div>
// //               ))}

// //             {((showingVideoFolders &&
// //               videoFolders.filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
// //                 .length === 0) ||
// //               (showingVideos &&
// //                 videosInFolder.filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
// //                   .length === 0) ||
// //               (!isVideoMode && currentPdfFolders.length === 0 && currentPdfVisibleFiles.length === 0)) && (
// //               <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300">
// //                 <Search size={48} className="mb-4 opacity-20" />
// //                 <p className="text-sm font-bold uppercase tracking-widest">No assets found</p>
// //               </div>
// //             )}
// //           </div>
// //         )}
// //       </div>

// //       {/* New Folder Modal */}
// //       <AnimatePresence>
// //         {showNewFolderModal && (
// //           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// //             <motion.div
// //               initial={{ opacity: 0 }}
// //               animate={{ opacity: 1 }}
// //               exit={{ opacity: 0 }}
// //               onClick={() => setShowNewFolderModal(false)}
// //               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// //             />
// //             <motion.div
// //               initial={{ opacity: 0, scale: 0.95, y: 20 }}
// //               animate={{ opacity: 1, scale: 1, y: 0 }}
// //               exit={{ opacity: 0, scale: 0.95, y: 20 }}
// //               className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-gray-100"
// //             >
// //               <div className="flex items-center justify-between mb-8">
// //                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// //                   Create New {isVideoMode ? 'Video' : 'PDF'} Folder
// //                 </h3>
// //                 <button onClick={() => setShowNewFolderModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
// //                   <X size={20} />
// //                 </button>
// //               </div>

// //               <form onSubmit={handleCreateFolder} className="space-y-6">
// //                 <div className="space-y-2">
// //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                     Folder Name
// //                   </label>
// //                   <input
// //                     autoFocus
// //                     required
// //                     type="text"
// //                     value={newFolderName}
// //                     onChange={e => setNewFolderName(e.target.value)}
// //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// //                     placeholder={isVideoMode ? 'e.g. Product Demos 2025' : 'e.g. 2025 Campaigns'}
// //                   />
// //                 </div>

// //                 <div className="space-y-2">
// //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                     Description (optional)
// //                   </label>
// //                   <textarea
// //                     rows="3"
// //                     value={newFolderDesc}
// //                     onChange={e => setNewFolderDesc(e.target.value)}
// //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// //                     placeholder="What's in this folder?"
// //                   />
// //                 </div>

// //                 <div className="flex gap-4">
// //                   <button
// //                     type="button"
// //                     onClick={() => setShowNewFolderModal(false)}
// //                     className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-200 transition-all"
// //                   >
// //                     Cancel
// //                   </button>
// //                   <button
// //                     type="submit"
// //                     disabled={creatingFolder || !newFolderName.trim()}
// //                     className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
// //                   >
// //                     {creatingFolder ? (
// //                       <>
// //                         <Loader2 className="animate-spin" size={16} /> Creating...
// //                       </>
// //                     ) : (
// //                       'Create Folder'
// //                     )}
// //                   </button>
// //                 </div>
// //               </form>
// //             </motion.div>
// //           </div>
// //         )}
// //       </AnimatePresence>

// //       {/* Upload Modal */}
// //       <AnimatePresence>
// //         {showUploadModal && (
// //           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// //             <motion.div
// //               initial={{ opacity: 0 }}
// //               animate={{ opacity: 1 }}
// //               exit={{ opacity: 0 }}
// //               onClick={resetUploadForm}
// //               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// //             />
// //             <motion.div
// //               initial={{ opacity: 0, scale: 0.95, y: 20 }}
// //               animate={{ opacity: 1, scale: 1, y: 0 }}
// //               exit={{ opacity: 0, scale: 0.95, y: 20 }}
// //               className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
// //             >
// //               <div className="flex items-center justify-between mb-8">
// //                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// //                   Upload {isVideoMode ? 'Video' : 'PDF'}
// //                 </h3>
// //                 <button onClick={resetUploadForm} className="p-2 text-gray-400 hover:text-gray-900">
// //                   <X size={20} />
// //                 </button>
// //               </div>

// //               <form onSubmit={handleUpload} className="space-y-6">
// //                 {/* File */}
// //                 <div className="space-y-2">
// //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                     {isVideoMode ? 'Video File' : 'PDF Files (Multiple Languages)'}
// //                   </label>
// //                   {isVideoMode ? (
// //                     <div className="relative group">
// //                       <input
// //                         type="file"
// //                         required
// //                         accept="video/*"
// //                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
// //                         onChange={handleFileChange}
// //                       />
// //                       <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// //                         <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
// //                         <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// //                           {newFileData.file ? newFileData.file.name : 'Click or drag video here'}
// //                         </span>
// //                       </div>
// //                     </div>
// //                   ) : (
// //                     <div className="space-y-4">
// //                       <div className="relative group">
// //                         <input
// //                           type="file"
// //                           required
// //                           multiple
// //                           accept=".pdf,application/pdf"
// //                           ref={pdfInputRef}
// //                           className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
// //                           onChange={handleFileChange}
// //                         />
// //                         <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// //                           <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
// //                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// //                             {pdfSelectedCount > 0 ? `${pdfSelectedCount} files selected` : 'Click or drag PDFs here'}
// //                           </span>
// //                         </div>
// //                       </div>
// //                       {/* Language selection for each file */}
// //                       {newFileData.files.map((fileData, index) => (
// //                         <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
// //                           <span className="text-sm font-bold text-gray-700 flex-1 truncate">
// //                             {fileData.file.name}
// //                           </span>
// //                           <select
// //                             required
// //                             value={fileData.lang}
// //                             onChange={e => {
// //                               setNewFileData(prev => {
// //                                 const updatedFiles = [...(prev.files || [])];
// //                                 if (updatedFiles[index]) {
// //                                   updatedFiles[index] = { ...updatedFiles[index], lang: e.target.value };
// //                                 }
// //                                 pdfSelectedRef.current = updatedFiles;
// //                                 setPdfSelectedCount(updatedFiles.length);
// //                                 return { ...prev, files: updatedFiles };
// //                               });
// //                             }}
// //                             className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400"
// //                           >
// //                             <option value="">Select Language</option>
// //                             <option value="en">English</option>
// //                             <option value="hi">Hindi</option>
// //                             <option value="gu">Gujarati</option>
// //                           </select>
// //                         </div>
// //                       ))}
// //                     </div>
// //                   )}
// //                 </div>

// //                 {/* Title */}
// //                 <div className="space-y-2">
// //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
// //                   <input
// //                     type="text"
// //                     required
// //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// //                     placeholder="Display name"
// //                     value={newFileData.title}
// //                     onChange={e => setNewFileData(prev => ({ ...prev, title: e.target.value }))}
// //                   />
// //                 </div>

// //                 {/* Description - video only */}
// //                 {isVideoMode && (
// //                   <div className="space-y-2">
// //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                       Description
// //                     </label>
// //                     <textarea
// //                       rows="3"
// //                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// //                       placeholder="What is this video about?"
// //                       value={newFileData.description}
// //                       onChange={e => setNewFileData(prev => ({ ...prev, description: e.target.value }))}
// //                     />
// //                   </div>
// //                 )}

// //                 {/* Folder - video only */}
// //                 {isVideoMode && (
// //                   <div className="space-y-2">
// //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                       Target Folder
// //                     </label>
// //                     <select
// //                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border border-transparent focus:border-indigo-400 transition-all appearance-none"
// //                       value={newFileData.folder || currentVideoFolderId || ''}
// //                       onChange={e => setNewFileData(prev => ({ ...prev, folder: e.target.value }))}
// //                     >
// //                       <option value="">Select folder...</option>
// //                       {videoFolders.map(f => (
// //                         <option key={f._id} value={f._id}>
// //                           {f.name}
// //                         </option>
// //                       ))}
// //                     </select>
// //                   </div>
// //                 )}

// //                 {/* Thumbnail - video only */}
// //                 {isVideoMode && (
// //                   <div className="space-y-2">
// //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// //                       Thumbnail (optional)
// //                     </label>
// //                     {!thumbnailPreview ? (
// //                       <div className="relative group">
// //                         <input
// //                           type="file"
// //                           accept="image/*"
// //                           className="absolute inset-0 opacity-0 cursor-pointer z-10"
// //                           onChange={handleThumbnailChange}
// //                         />
// //                         <div className="w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// //                           <Upload className="text-gray-400 group-hover:text-indigo-500" size={28} />
// //                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// //                             Choose thumbnail
// //                           </span>
// //                         </div>
// //                       </div>
// //                     ) : (
// //                       <div className="relative rounded-2xl overflow-hidden border border-gray-200">
// //                         <img
// //                           src={thumbnailPreview}
// //                           alt="Thumbnail preview"
// //                           className="w-full h-40 object-cover"
// //                         />
// //                         <button
// //                           type="button"
// //                           onClick={() => {
// //                             setNewFileData(prev => ({ ...prev, thumbnail: null }));
// //                             setThumbnailPreview(null);
// //                           }}
// //                           className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow"
// //                         >
// //                           <X size={16} />
// //                         </button>
// //                       </div>
// //                     )}
// //                   </div>
// //                 )}

// //                 {/* Progress */}
// //                 {uploading && (
// //                   <div className="space-y-3 pt-2">
// //                     <div className="flex justify-between text-xs font-bold">
// //                       <span className="capitalize">{uploadStatus}...</span>
// //                       <span>{uploadProgress}%</span>
// //                     </div>
// //                     <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
// //                       <motion.div
// //                         className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
// //                         initial={{ width: 0 }}
// //                         animate={{ width: `${uploadProgress}%` }}
// //                         transition={{ duration: 0.4 }}
// //                       />
// //                     </div>

// //                     {uploadStatus === 'processing' && (
// //                       <p className="text-xs text-amber-700 flex items-center gap-2">
// //                         <Loader2 className="animate-spin" size={14} />
// //                         Finalizing upload (HLS conversion may be running)...
// //                       </p>
// //                     )}

// //                     {uploadStatus === 'done' && (
// //                       <p className="text-xs text-green-700 flex items-center gap-2">
// //                         <CheckCircle size={14} />
// //                         Upload completed successfully!
// //                       </p>
// //                     )}
// //                   </div>
// //                 )}

// //                 <button
// //                   type="submit"
// //                   disabled={
// //                     uploading ||
// //                     (isVideoMode
// //                       ? !newFileData.file
// //                       : pdfSelectedCount === 0)
// //                   }
// //                   className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 hover:bg-gray-800 transition-all"
// //                 >
// //                   {uploading ? 'Uploading...' : 'Start Upload'}
// //                 </button>
// //               </form>
// //             </motion.div>
// //           </div>
// //         )}
// //       </AnimatePresence>

// //       {/* Video Preview Modal */}
// //       <AnimatePresence>
// //         {selectedVideo && !isSelectionMode && (
// //           <motion.div
// //             initial={{ opacity: 0 }}
// //             animate={{ opacity: 1 }}
// //             exit={{ opacity: 0 }}
// //             className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl"
// //             onClick={() => setSelectedVideo(null)}
// //           >
// //             <motion.div
// //               initial={{ scale: 0.9, opacity: 0 }}
// //               animate={{ scale: 1, opacity: 1 }}
// //               exit={{ scale: 0.9, opacity: 0 }}
// //               className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
// //               onClick={e => e.stopPropagation()}
// //             >
// //               <button
// //                 onClick={() => setSelectedVideo(null)}
// //                 className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-red-600/80 p-3 rounded-full transition-all text-white border border-white/30 backdrop-blur-md shadow-lg"
// //               >
// //                 <X size={24} />
// //               </button>

// //               <div className="w-full h-full relative">
// //                 {!isVideoReady && (
// //                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 pointer-events-none">
// //                     <Loader2 className="animate-spin text-white" size={48} />
// //                     <p className="mt-4 text-white font-medium">Loading video...</p>
// //                   </div>
// //                 )}

// //                 <div
// //                   ref={videoRef}
// //                   className="w-full h-full"
// //                 />
// //               </div>

// //               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
// //                 {selectedVideo.title}
// //               </div>
// //             </motion.div>
// //           </motion.div>
// //         )}
// //       </AnimatePresence>

// //       {/* PDF Preview Modal */}
// //       <AnimatePresence>
// //         {selectedPdf && !isSelectionMode && (
// //           <motion.div
// //             initial={{ opacity: 0 }}
// //             animate={{ opacity: 1 }}
// //             exit={{ opacity: 0 }}
// //             className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-6 backdrop-blur-xl"
// //             onClick={() => setSelectedPdf(null)}
// //           >
// //             <motion.div
// //               initial={{ scale: 0.92, opacity: 0 }}
// //               animate={{ scale: 1, opacity: 1 }}
// //               exit={{ scale: 0.92, opacity: 0 }}
// //               className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
// //               onClick={e => e.stopPropagation()}
// //             >
// //               <button
// //                 onClick={() => setSelectedPdf(null)}
// //                 className="absolute top-4 right-4 z-50 bg-gray-900/80 hover:bg-red-600/90 p-3 rounded-full transition-all text-white shadow-lg"
// //               >
// //                 <X size={24} />
// //               </button>

// //               <div className="w-full h-full pt-16 bg-gray-50 overflow-auto p-4">
// //                 {(() => {
                  
// //                   const rawPath =
// //                     selectedPdf.path ||
// //                     selectedPdf.url ||
// //                     selectedPdf.filename ||
// //                     selectedPdf.filePath ||
// //                     selectedPdf.location ||
// //                     '';

// //                   const pdfUrl = joinUrl(API_URL, rawPath);
                    
// //                   console.log("Selected PDF full object:", selectedPdf);
// //                   console.log("Final PDF URL:", pdfUrl);

// //                   if (!pdfUrl || pdfUrl === API_URL) {
// //                     return (
// //                       <div className="flex items-center justify-center h-full text-red-600 font-medium p-8 text-center">
// //                         PDF path not found or invalid. Check console.
// //                       </div>
// //                     );
// //                   }

// //                   const token = localStorage.getItem('token') || '';

// //                   return (
// //                     <Document
// //                       file={{
// //                         url: pdfUrl,
// //                         httpHeaders: {
// //                           Authorization: token ? `Bearer ${token}` : '',
// //                         },
// //                       }}
// //                       onLoadSuccess={() => console.log('PDF loaded successfully!')}
// //                       onLoadError={(err) => {
// //                         console.error('PDF load error:', err);
// //                       }}
// //                       loading={
// //                         <div className="flex flex-col items-center justify-center h-full text-gray-600">
// //                           <Loader2 className="animate-spin mb-4" size={48} />
// //                           <p>Loading PDF... Please wait</p>
// //                         </div>
// //                       }
// //                       error={
// //                         <div className="flex flex-col items-center justify-center h-full text-red-600 p-8 text-center">
// //                           <p className="mb-4 text-lg font-medium">Failed to load PDF</p>
// //                           <p className="mb-6">It may be still processing or require authentication.</p>
// //                           <a
// //                             href={pdfUrl}
// //                             target="_blank"
// //                             rel="noopener noreferrer"
// //                             className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
// //                           >
// //                             <Download size={18} /> Download PDF
// //                           </a>
// //                         </div>
// //                       }
// //                     >
// //                       <Page
// //                         pageNumber={1}
// //                         width={Math.min(900, window.innerWidth - 120)}
// //                         renderTextLayer={false}
// //                         renderAnnotationLayer={false}
// //                       />
// //                     </Document>
// //                   );
// //                 })()}
// //               </div>

// //               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
// //                 {selectedPdf.title || 'PDF Preview'}
// //               </div>
// //             </motion.div>
// //           </motion.div>
// //         )}
// //       </AnimatePresence>
// //     </div>
// //   );
// // };

// // export default MediaLibrary;







// // // import React, { useState, useEffect, useMemo, useRef } from 'react';
// // // import { Document, Page, pdfjs } from 'react-pdf';
// // // import api from '../../services/api';
// // // import {
// // //   Folder,
// // //   Video,
// // //   FileText,
// // //   Plus,
// // //   Trash2,
// // //   ChevronRight,
// // //   Search,
// // //   Upload,
// // //   X,
// // //   FolderPlus,
// // //   MoreVertical,
// // //   Download,
// // //   File,
// // //   ChevronLeft,
// // //   Loader2,
// // //   Play,
// // //   CheckCircle
// // // } from 'lucide-react';
// // // import { motion, AnimatePresence } from 'framer-motion';
// // // import { v4 as uuidv4 } from 'uuid';
// // // import videojs from 'video.js';
// // // import 'video.js/dist/video-js.css';

// // // pdfjs.GlobalWorkerOptions.workerSrc = new URL(
// // //   'pdfjs-dist/build/pdf.worker.min.mjs',
// // //   import.meta.url
// // // ).toString();

// // // const API_URL = import.meta.env.VITE_API_URL;

// // // const CHUNK_SIZE = 5 * 1024 * 1024;

// // // const joinUrl = (base, path) => {
// // //   if (!path) return base;
// // //   const cleanBase = base.replace(/\/+$/, '');
// // //   const cleanPath = path.replace(/^\/+/, '');
// // //   return `${cleanBase}/${cleanPath}`;
// // // };

// // // const MediaLibrary = ({ type = 'video', onSelect }) => {
// // //   // ── Common states ───────────────────────────────────────
// // //   const [loading, setLoading] = useState(true);
// // //   const [searchTerm, setSearchTerm] = useState('');
// // //   const [uploading, setUploading] = useState(false);
// // //   const [showUploadModal, setShowUploadModal] = useState(false);
// // //   const [showNewFolderModal, setShowNewFolderModal] = useState(false);
// // //   const [newFolderName, setNewFolderName] = useState('');
// // //   const [newFolderDesc, setNewFolderDesc] = useState('');
// // //   const [creatingFolder, setCreatingFolder] = useState(false);

// // //   // ── PDF mode states ──
// // //   const [pdfFiles, setPdfFiles] = useState([]);
// // //   const [currentPdfPath, setCurrentPdfPath] = useState('/');

// // //   // ── VIDEO mode states ──
// // //   const [videoFolders, setVideoFolders] = useState([]);
// // //   const [videosInFolder, setVideosInFolder] = useState([]);
// // //   const [currentVideoFolderId, setCurrentVideoFolderId] = useState(null);

// // //   // ── Upload form states ──
// // //   const [newFileData, setNewFileData] = useState({
// // //     title: '',
// // //     description: '',
// // //     files: [], // For PDFs: array of {file, lang}
// // //     file: null, // For videos
// // //     folder: '',
// // //     thumbnail: null
// // //   });
// // //   const [thumbnailPreview, setThumbnailPreview] = useState(null);
// // //   const [uploadProgress, setUploadProgress] = useState(0);
// // //   const [uploadStatus, setUploadStatus] = useState('idle');

// // //   // ── Preview states ──
// // //   const [selectedVideo, setSelectedVideo] = useState(null);
// // //   const [selectedPdf, setSelectedPdf] = useState(null);
// // //   const videoRef = useRef(null);
// // //   const playerRef = useRef(null);
// // //   const pdfInputRef = useRef(null);
// // //   const pdfSelectedRef = useRef([]);
// // //   const [pdfSelectedCount, setPdfSelectedCount] = useState(0);
// // //   const [isVideoReady, setIsVideoReady] = useState(false);

// // //   const isVideoMode = type === 'video';
// // //   const endpoint = '/admin/pdf-library';

// // //   const isSelectionMode = !!onSelect;

// // //   // Get JWT token from localStorage (adjust if you store it differently)
// // //   const token = localStorage.getItem('token') || '';

// // //   // ─────────────────────────────────────────────────────────
// // //   // Fetch data
// // //   // ─────────────────────────────────────────────────────────

// // //   useEffect(() => {
// // //     if (isVideoMode) {
// // //       if (currentVideoFolderId) {
// // //         fetchVideosInFolder(currentVideoFolderId);
// // //       } else {
// // //         fetchVideoRootFolders();
// // //       }
// // //     } else {
// // //       fetchPdfFiles();
// // //     }
// // //   }, [type, currentVideoFolderId, currentPdfPath]);

// // //   const fetchVideoRootFolders = async () => {
// // //     setLoading(true);
// // //     try {
// // //       const res = await api.get(`${API_URL}/api/v1/admin/folders`);
// // //       setVideoFolders(res.data?.data || []);
// // //       setVideosInFolder([]);
// // //     } catch (err) {
// // //       console.error('Failed to load video folders:', err);
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   const fetchVideosInFolder = async (folderId) => {
// // //     setLoading(true);
// // //     try {
// // //       const res = await api.get(`${API_URL}/api/v1/admin/folders/${folderId}/videos`);
// // //       setVideosInFolder(res.data?.data || []);
// // //     } catch (err) {
// // //       console.error('Failed to load videos in folder:', err);
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   const fetchPdfFiles = async () => {
// // //     setLoading(true);
// // //     try {
// // //       const response = await api.get(endpoint);
// // //       setPdfFiles(response.data.data || []);
// // //     } catch (error) {
// // //       console.error('Failed to fetch PDFs:', error);
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   // ─────────────────────────────────────────────────────────
// // //   // PDF folder logic
// // //   // ─────────────────────────────────────────────────────────

// // //   const { currentPdfFolders, currentPdfVisibleFiles } = useMemo(() => {
// // //     if (isVideoMode) return { currentPdfFolders: [], currentPdfVisibleFiles: [] };

// // //     const folders = new Set();
// // //     const contentFiles = [];

// // //     pdfFiles.forEach(file => {
// // //       const folderPath = file.folder || '/';
// // //       if (folderPath === currentPdfPath) {
// // //         contentFiles.push(file);
// // //       } else if (folderPath.startsWith(currentPdfPath === '/' ? '/' : currentPdfPath + '/')) {
// // //         const remaining = folderPath.slice(currentPdfPath === '/' ? 1 : currentPdfPath.length + 1);
// // //         const subFolder = remaining.split('/')[0];
// // //         if (subFolder) folders.add(subFolder);
// // //       }
// // //     });

// // //     const visible = contentFiles.filter(
// // //       f => !f.title.includes('Folder Marker') && !(f.filename || '').includes('folder-marker')
// // //     );

// // //     let filtered = visible;
// // //     if (searchTerm) {
// // //       filtered = pdfFiles.filter(
// // //         f =>
// // //           f.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
// // //           !f.title.includes('Folder Marker') &&
// // //           !(f.filename || '').includes('folder-marker')
// // //       );
// // //     }

// // //     return {
// // //       currentPdfFolders: Array.from(folders).sort(),
// // //       currentPdfVisibleFiles: searchTerm ? filtered : visible
// // //     };
// // //   }, [pdfFiles, currentPdfPath, searchTerm, isVideoMode]);

// // //   const handlePdfFolderClick = folderName => {
// // //     const newPath = currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`;
// // //     setCurrentPdfPath(newPath);
// // //   };

// // //   const handlePdfBack = () => {
// // //     if (currentPdfPath === '/') return;
// // //     const parts = currentPdfPath.split('/').filter(Boolean);
// // //     parts.pop();
// // //     setCurrentPdfPath('/' + parts.join('/'));
// // //   };

// // //   // ─────────────────────────────────────────────────────────
// // //   // Folder creation
// // //   // ─────────────────────────────────────────────────────────

// // //   const createFolder = async folderName => {
// // //     if (!folderName.trim()) return false;
// // //     setCreatingFolder(true);

// // //     try {
// // //       if (isVideoMode) {
// // //         const response = await api.post(`${API_URL}/api/v1/admin/folders`, {
// // //           name: folderName.trim(),
// // //           parent: currentVideoFolderId || null
// // //         });
// // //         await fetchVideoRootFolders();
// // //         if (response.data?._id) {
// // //           setCurrentVideoFolderId(response.data._id);
// // //         }
// // //         return true;
// // //       } else {
// // //         // const formData = new FormData();
// // //         // const minimalPdf = `%PDF-1.3\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n...`;
// // //         // const dummyBlob = new Blob([minimalPdf], { type: 'application/pdf' });
// // //         // const safeName = folderName.replace(/[^a-zA-Z0-9-_]/g, '_');
// // //         // const dummyFilename = `folder-marker-${safeName}.pdf`;

// // //         // formData.append('pdf', dummyBlob, dummyFilename);
// // //         // formData.append('title', `Folder Marker: ${folderName} (do not delete)`);
// // //         // formData.append('folder', currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`);

// // //         // await api.post(endpoint, formData, {
// // //         //   headers: { 'Content-Type': 'multipart/form-data' }
// // //         // });

// // //         await fetchPdfFiles();
// // //         return true;
// // //       }
// // //     } catch (err) {
// // //       console.error('Folder creation failed:', err);
// // //       alert('Failed to create folder');
// // //       return false;
// // //     } finally {
// // //       setCreatingFolder(false);
// // //     }
// // //   };

// // //   const handleCreateFolder = async e => {
// // //     e.preventDefault();
// // //     if (!newFolderName.trim()) {
// // //       alert('Please enter a folder name');
// // //       return;
// // //     }

// // //     const success = await createFolder(newFolderName);
// // //     if (success) {
// // //       if (!isVideoMode) handlePdfFolderClick(newFolderName);
// // //       setNewFolderName('');
// // //       setNewFolderDesc('');
// // //       setShowNewFolderModal(false);
// // //     }
// // //   };

// // //   // ─────────────────────────────────────────────────────────
// // //   // Upload logic
// // //   // ─────────────────────────────────────────────────────────

// // //   const handleFileChange = e => {
// // //     if (isVideoMode) {
// // //       if (e.target.files?.[0]) {
// // //         const file = e.target.files[0];
// // //         setNewFileData(prev => ({
// // //           ...prev,
// // //           file,
// // //           title: prev.title || file.name.split('.')[0]
// // //         }));
// // //       }
// // //     } else {
// // //       // PDFs: treat the input as source-of-truth (replace selection)
// // //       const selectedFiles = Array.from(e.target.files || []).map(file => ({ file, lang: 'en' }));
// // //       pdfSelectedRef.current = selectedFiles;
// // //       setPdfSelectedCount(selectedFiles.length);
// // //       setNewFileData(prev => ({
// // //         ...prev,
// // //         files: selectedFiles,
// // //         title: prev.title || (selectedFiles[0] ? selectedFiles[0].file.name.split('.')[0] : '')
// // //       }));
// // //     }
// // //   };

// // //   const resetUploadForm = () => {
// // //     setShowUploadModal(false);
// // //     setUploading(false);
// // //     setUploadProgress(0);
// // //     setUploadStatus('idle');
// // //     setThumbnailPreview(null);

// // //     pdfSelectedRef.current = [];
// // //     setPdfSelectedCount(0);
// // //     if (pdfInputRef.current) {
// // //       pdfInputRef.current.value = '';
// // //     }

// // //     setNewFileData({
// // //       title: '',
// // //       description: '',
// // //       files: [],
// // //       file: null,
// // //       folder: '',
// // //       thumbnail: null
// // //     });
// // //   };

// // //   const handleThumbnailChange = e => {
// // //     if (e.target.files?.[0]) {
// // //       const file = e.target.files[0];
// // //       setNewFileData(prev => ({ ...prev, thumbnail: file }));
// // //       setThumbnailPreview(URL.createObjectURL(file));
// // //     }
// // //   };

// // //   const uploadVideo = async () => {
// // //     if (!newFileData.file) return;
// // //     setUploading(true);
// // //     setUploadStatus('uploading');
// // //     setUploadProgress(0);

// // //     const uploadId = uuidv4();
// // //     const totalChunks = Math.ceil(newFileData.file.size / CHUNK_SIZE);

// // //     try {
// // //       for (let i = 0; i < totalChunks; i++) {
// // //         const start = i * CHUNK_SIZE;
// // //         const end = Math.min(start + CHUNK_SIZE, newFileData.file.size);
// // //         const chunk = newFileData.file.slice(start, end);

// // //         const formData = new FormData();
// // //         formData.append('chunk', chunk, `chunk-${i}`);
// // //         formData.append('chunkIndex', i);
// // //         formData.append('uploadId', uploadId);
// // //         formData.append('totalChunks', totalChunks);
// // //         formData.append('fileName', newFileData.file.name);

// // //         await api.post(`${API_URL}/api/v1/admin/video-library/upload-chunk`, formData, {
// // //           headers: { 'Content-Type': 'multipart/form-data' }
// // //         });

// // //         setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
// // //       }

// // //       setUploadStatus('processing');

// // //       let thumbnailPath = null;
// // //       if (newFileData.thumbnail) {
// // //         const thumbForm = new FormData();
// // //         thumbForm.append('thumbnail', newFileData.thumbnail);
// // //         const thumbRes = await api.post(
// // //           `${API_URL}/api/v1/admin/video-library/upload-thumbnail`,
// // //           thumbForm,
// // //           { headers: { 'Content-Type': 'multipart/form-data' } }
// // //         );
// // //         thumbnailPath = thumbRes.data.thumbnailPath;
// // //       }

// // //       await api.post(`${API_URL}/api/v1/admin/video-library/complete-upload`, {
// // //         uploadId,
// // //         fileName: newFileData.file.name,
// // //         title: newFileData.title.trim(),
// // //         description: newFileData.description || '',
// // //         totalChunks,
// // //         folderId: newFileData.folder || currentVideoFolderId || null,
// // //         thumbnailPath
// // //       });

// // //       setUploadStatus('done');

// // //       if (currentVideoFolderId) {
// // //         await fetchVideosInFolder(currentVideoFolderId);
// // //       } else {
// // //         await fetchVideoRootFolders();
// // //       }

// // //       setTimeout(() => {
// // //         setShowUploadModal(false);
// // //         setNewFileData({ title: '', description: '', file: null, folder: '', thumbnail: null });
// // //         setThumbnailPreview(null);
// // //         setUploadProgress(0);
// // //         setUploadStatus('idle');
// // //       }, 2200);
// // //     } catch (err) {
// // //       console.error('Upload failed:', err);
// // //       setUploadStatus('error');
// // //       alert('Upload failed');
// // //     } finally {
// // //       setUploading(false);
// // //     }
// // //   };

// // //   const uploadLock = useRef(false);

// // //   const handleUpload = async e => {
// // //   e.preventDefault();

// // //   if (uploadLock.current) return;
// // //   uploadLock.current = true;

// // //   try {
// // //     if (isVideoMode) {
// // //       if (!newFileData.file) return;
// // //       await uploadVideo();
// // //     } else {
// // //       // PDF upload
// // //       let selectedFileEntries = newFileData.files || [];
// // //       if (selectedFileEntries.length === 0 && pdfSelectedRef.current?.length) {
// // //         selectedFileEntries = pdfSelectedRef.current;
// // //       }
// // //       if (
// // //         selectedFileEntries.length === 0 &&
// // //         pdfInputRef.current?.files &&
// // //         pdfInputRef.current.files.length > 0
// // //       ) {
// // //         selectedFileEntries = Array.from(pdfInputRef.current.files).map(file => ({
// // //           file,
// // //           lang: 'en',
// // //         }));
// // //       }

// // //       if (selectedFileEntries.length === 0) {
// // //         alert('Please select one or more PDF files before uploading.');
// // //         return;
// // //       }

// // //       setUploading(true);
// // //       setUploadStatus('uploading');
// // //       setUploadProgress(10);

// // //       // Ensure all files have a language (default to English for missing values)
// // //       const filesWithLang = selectedFileEntries.map(fileData => ({
// // //         ...fileData,
// // //         lang: fileData.lang || 'en'
// // //       }));

// // //       const formData = new FormData();
// // //       filesWithLang.forEach(fileData => {
// // //         formData.append('pdfs', fileData.file);
// // //       });
// // //       formData.append('title', newFileData.title);
// // //       formData.append('folder', currentPdfPath);
// // //       formData.append('languages', JSON.stringify(filesWithLang.map(f => f.lang)));

// // //       await api.post(endpoint, formData, {
// // //         headers: { 'Content-Type': 'multipart/form-data' }
// // //       });

// // //       setUploadProgress(100);
// // //       setUploadStatus('done');

// // //       await fetchPdfFiles();
// // //       alert('PDFs uploaded successfully!');
// // //       resetUploadForm();
// // //     }
// // //   } catch (err) {
// // //     console.error('Upload failed:', err);
// // //     alert('Upload failed: ' + (err.response?.data?.message || err.message));
// // //   } finally {
// // //     setUploading(false);
// // //     uploadLock.current = false; // ✅ RELEASE LOCK
// // //   }
// // // };


// // //   // ─────────────────────────────────────────────────────────
// // //   // Video player effect (FIXED VERSION)
// // //   // ─────────────────────────────────────────────────────────

// // //  useEffect(() => {
// // //   if (
// // //     !selectedVideo ||
// // //     !videoRef.current ||
// // //     selectedVideo.status !== 'completed' ||
// // //     !selectedVideo.hlsPath ||
// // //     selectedVideo.hlsPath === 'pending'
// // //   ) {
// // //     setIsVideoReady(false);
// // //     return;
// // //   }

// // //   const token = localStorage.getItem('token') || '';
// // //   const src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;

// // //   console.log("HLS URL:", src);

// // //   // ── This is the reliable way to add headers globally for all HLS requests ──
// // //   const originalXhr = videojs.xhr;

// // //   videojs.xhr = function(options, callback) {
// // //     if (!options.headers) {
// // //       options.headers = {};
// // //     }
// // //     if (token) {
// // //       options.headers['Authorization'] = `Bearer ${token}`;
// // //     }
// // //     console.log("→ Video.js xhr intercepted → added Bearer token to:", options.uri || options.url);

// // //     return originalXhr.call(this, options, callback);
// // //   };

// // //   const player = videojs(videoRef.current, {
// // //     controls: true,
// // //     autoplay: false,
// // //     preload: 'auto',
// // //     sources: [{ src, type: 'application/x-mpegURL' }]
// // //   });

// // //   playerRef.current = player;

// // //   const onCanPlay = () => {
// // //     console.log("Video can play → metadata loaded");
// // //     setIsVideoReady(true);
// // //   };

// // //   player.on('canplay', onCanPlay);
// // //   player.on('playing', () => setIsVideoReady(true));
// // //   player.on('waiting', () => setIsVideoReady(false));

// // //   return () => {
// // //     // Restore original xhr on cleanup
// // //     videojs.xhr = originalXhr;
// // //     player.dispose();
// // //     playerRef.current = null;
// // //     setIsVideoReady(false);
// // //   };
// // // }, [selectedVideo]);

// // //   // ─────────────────────────────────────────────────────────
// // //   // Render helpers
// // //   // ─────────────────────────────────────────────────────────

// // //   const showingVideoFolders = isVideoMode && !currentVideoFolderId;
// // //   const showingVideos = isVideoMode && currentVideoFolderId;

// // //   const getHoverLabel = () => (isSelectionMode ? 'Select' : 'Open');

// // //   const handleItemClick = item => {
// // //     if (isSelectionMode) {
// // //       onSelect(item);
// // //     } else {
// // //       if (isVideoMode) {
// // //         setSelectedVideo(item);
// // //         if (!item.hlsPath) {
// // //           alert('This video is still processing or has no playable format yet.');
// // //         }
// // //       } else {
// // //         setSelectedPdf(item);
// // //         console.log("[PDF selected] Full item:", item);
// // //       console.log("[PDF selected] _id:", item._id);
// // //       console.log("[PDF selected] url:", item.url);
// // //       console.log("[PDF selected] filename:", item.filename);
// // //       }
// // //     }
// // //   };

// // //   // ─────────────────────────────────────────────────────────
// // //   // JSX
// // //   // ─────────────────────────────────────────────────────────

// // //   return (
// // //     <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
// // //       {/* Header */}
// // //       <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
// // //         <div className="flex items-center gap-4">
// // //           {(isVideoMode && currentVideoFolderId) || (!isVideoMode && currentPdfPath !== '/') ? (
// // //             <button
// // //               onClick={isVideoMode ? () => setCurrentVideoFolderId(null) : handlePdfBack}
// // //               className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-600"
// // //             >
// // //               <ChevronLeft size={20} />
// // //             </button>
// // //           ) : null}

// // //           <div className="flex flex-col">
// // //             <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">
// // //               {isVideoMode ? (showingVideoFolders ? 'Video Folders' : 'Videos') : 'PDF Library'}
// // //             </h3>
// // //             <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
// // //               {isVideoMode
// // //                 ? showingVideos
// // //                   ? videoFolders.find(f => f._id === currentVideoFolderId)?.name || '—'
// // //                   : '/'
// // //                 : currentPdfPath}
// // //             </p>
// // //           </div>
// // //         </div>

// // //         <div className="flex items-center gap-3">
// // //           <div className="relative">
// // //             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
// // //             <input
// // //               type="text"
// // //               placeholder="Search library..."
// // //               className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none text-xs font-bold w-48 md:w-64 focus:border-indigo-400 transition-all"
// // //               value={searchTerm}
// // //               onChange={e => setSearchTerm(e.target.value)}
// // //             />
// // //           </div>

// // //           <button
// // //             onClick={() => setShowUploadModal(true)}
// // //             className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all shadow-md shadow-gray-200"
// // //           >
// // //             <Upload size={14} strokeWidth={3} /> Upload
// // //           </button>

// // //           <button
// // //             onClick={() => setShowNewFolderModal(true)}
// // //             className="p-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-all"
// // //             title="Create new folder"
// // //           >
// // //             <FolderPlus size={18} />
// // //           </button>
// // //         </div>
// // //       </div>

// // //       {/* Content */}
// // //       <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
// // //         {loading ? (
// // //           <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
// // //             <Loader2 className="animate-spin" size={40} />
// // //             <p className="text-sm font-bold uppercase tracking-widest">
// // //               {isVideoMode
// // //                 ? currentVideoFolderId
// // //                   ? 'Loading videos...'
// // //                   : 'Loading folders...'
// // //                 : 'Loading PDFs...'}
// // //             </p>
// // //           </div>
// // //         ) : (
// // //           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
// // //             {/* Video Folders */}
// // //             {showingVideoFolders &&
// // //               videoFolders
// // //                 .filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
// // //                 .map(folder => (
// // //                   <motion.div
// // //                     key={folder._id}
// // //                     initial={{ opacity: 0, y: 10 }}
// // //                     animate={{ opacity: 1, y: 0 }}
// // //                     onDoubleClick={() => setCurrentVideoFolderId(folder._id)}
// // //                     className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// // //                   >
// // //                     <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// // //                       <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// // //                     </div>
// // //                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">
// // //                       {folder.name}
// // //                     </span>
// // //                   </motion.div>
// // //                 ))}

// // //             {/* Videos */}
// // //             {showingVideos &&
// // //               videosInFolder
// // //                 .filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
// // //                 .map(video => (
// // //                   <motion.div
// // //                     key={video._id}
// // //                     initial={{ opacity: 0, y: 10 }}
// // //                     animate={{ opacity: 1, y: 0 }}
// // //                     className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// // //                     onClick={() => handleItemClick(video)}
// // //                   >
// // //                     <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// // //                       <Video size={30} />
// // //                     </div>
// // //                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={video.title}>
// // //                       {video.title}
// // //                     </span>
// // //                     {video.duration && (
// // //                       <span className="text-[10px] font-bold text-gray-400 mt-1">
// // //                         {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
// // //                       </span>
// // //                     )}
// // //                     <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// // //                       <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// // //                         {getHoverLabel()}
// // //                       </span>
// // //                     </div>
// // //                   </motion.div>
// // //                 ))}

// // //             {/* PDF Folders */}
// // //             {!isVideoMode &&
// // //               currentPdfFolders.map(folder => (
// // //                 <motion.div
// // //                   key={folder}
// // //                   initial={{ opacity: 0, y: 10 }}
// // //                   animate={{ opacity: 1, y: 0 }}
// // //                   onDoubleClick={() => handlePdfFolderClick(folder)}
// // //                   className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// // //                 >
// // //                   <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// // //                     <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// // //                   </div>
// // //                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">{folder}</span>
// // //                 </motion.div>
// // //               ))}

// // //             {/* PDF Files */}
// // //             {!isVideoMode &&
// // //               currentPdfVisibleFiles.map(file => (
// // //                 <motion.div
// // //                   key={file._id}
// // //                   initial={{ opacity: 0, y: 10 }}
// // //                   animate={{ opacity: 1, y: 0 }}
// // //                   className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// // //                   onClick={() => handleItemClick(file)}
// // //                 >
// // //                   <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// // //                     <FileText size={30} />
// // //                   </div>
// // //                   <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={file.title}>
// // //                     {file.title}
// // //                   </span>
// // //                   <div className="flex gap-1 mt-1">
// // //                     {file.languages?.map(lang => (
// // //                       <span key={lang.lang} className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full">
// // //                         {lang.lang}
// // //                       </span>
// // //                     ))}
// // //                   </div>
// // //                   <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// // //                     <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// // //                       {getHoverLabel()}
// // //                     </span>
// // //                   </div>
// // //                 </motion.div>
// // //               ))}

// // //             {((showingVideoFolders &&
// // //               videoFolders.filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
// // //                 .length === 0) ||
// // //               (showingVideos &&
// // //                 videosInFolder.filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
// // //                   .length === 0) ||
// // //               (!isVideoMode && currentPdfFolders.length === 0 && currentPdfVisibleFiles.length === 0)) && (
// // //               <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300">
// // //                 <Search size={48} className="mb-4 opacity-20" />
// // //                 <p className="text-sm font-bold uppercase tracking-widest">No assets found</p>
// // //               </div>
// // //             )}
// // //           </div>
// // //         )}
// // //       </div>

// // //       {/* New Folder Modal */}
// // //       <AnimatePresence>
// // //         {showNewFolderModal && (
// // //           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// // //             <motion.div
// // //               initial={{ opacity: 0 }}
// // //               animate={{ opacity: 1 }}
// // //               exit={{ opacity: 0 }}
// // //               onClick={() => setShowNewFolderModal(false)}
// // //               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// // //             />
// // //             <motion.div
// // //               initial={{ opacity: 0, scale: 0.95, y: 20 }}
// // //               animate={{ opacity: 1, scale: 1, y: 0 }}
// // //               exit={{ opacity: 0, scale: 0.95, y: 20 }}
// // //               className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-gray-100"
// // //             >
// // //               <div className="flex items-center justify-between mb-8">
// // //                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// // //                   Create New {isVideoMode ? 'Video' : 'PDF'} Folder
// // //                 </h3>
// // //                 <button onClick={() => setShowNewFolderModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
// // //                   <X size={20} />
// // //                 </button>
// // //               </div>

// // //               <form onSubmit={handleCreateFolder} className="space-y-6">
// // //                 <div className="space-y-2">
// // //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                     Folder Name
// // //                   </label>
// // //                   <input
// // //                     autoFocus
// // //                     required
// // //                     type="text"
// // //                     value={newFolderName}
// // //                     onChange={e => setNewFolderName(e.target.value)}
// // //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// // //                     placeholder={isVideoMode ? 'e.g. Product Demos 2025' : 'e.g. 2025 Campaigns'}
// // //                   />
// // //                 </div>

// // //                 <div className="space-y-2">
// // //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                     Description (optional)
// // //                   </label>
// // //                   <textarea
// // //                     rows="3"
// // //                     value={newFolderDesc}
// // //                     onChange={e => setNewFolderDesc(e.target.value)}
// // //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// // //                     placeholder="What's in this folder?"
// // //                   />
// // //                 </div>

// // //                 <div className="flex gap-4">
// // //                   <button
// // //                     type="button"
// // //                     onClick={() => setShowNewFolderModal(false)}
// // //                     className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-200 transition-all"
// // //                   >
// // //                     Cancel
// // //                   </button>
// // //                   <button
// // //                     type="submit"
// // //                     disabled={creatingFolder || !newFolderName.trim()}
// // //                     className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
// // //                   >
// // //                     {creatingFolder ? (
// // //                       <>
// // //                         <Loader2 className="animate-spin" size={16} /> Creating...
// // //                       </>
// // //                     ) : (
// // //                       'Create Folder'
// // //                     )}
// // //                   </button>
// // //                 </div>
// // //               </form>
// // //             </motion.div>
// // //           </div>
// // //         )}
// // //       </AnimatePresence>

// // //       {/* Upload Modal */}
// // //       <AnimatePresence>
// // //         {showUploadModal && (
// // //           <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// // //             <motion.div
// // //               initial={{ opacity: 0 }}
// // //               animate={{ opacity: 1 }}
// // //               exit={{ opacity: 0 }}
// // //               onClick={resetUploadForm}
// // //               className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// // //             />
// // //             <motion.div
// // //               initial={{ opacity: 0, scale: 0.95, y: 20 }}
// // //               animate={{ opacity: 1, scale: 1, y: 0 }}
// // //               exit={{ opacity: 0, scale: 0.95, y: 20 }}
// // //               className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
// // //             >
// // //               <div className="flex items-center justify-between mb-8">
// // //                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// // //                   Upload {isVideoMode ? 'Video' : 'PDF'}
// // //                 </h3>
// // //                 <button onClick={resetUploadForm} className="p-2 text-gray-400 hover:text-gray-900">
// // //                   <X size={20} />
// // //                 </button>
// // //               </div>

// // //               <form onSubmit={handleUpload} className="space-y-6">
// // //                 {/* File */}
// // //                 <div className="space-y-2">
// // //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                     {isVideoMode ? 'Video File' : 'PDF Files (Multiple Languages)'}
// // //                   </label>
// // //                   {isVideoMode ? (
// // //                     <div className="relative group">
// // //                       <input
// // //                         type="file"
// // //                         required
// // //                         accept="video/*"
// // //                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
// // //                         onChange={handleFileChange}
// // //                       />
// // //                       <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// // //                         <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
// // //                         <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// // //                           {newFileData.file ? newFileData.file.name : 'Click or drag video here'}
// // //                         </span>
// // //                       </div>
// // //                     </div>
// // //                   ) : (
// // //                     <div className="space-y-4">
// // //                       <div className="relative group">
// // //                         <input
// // //                           type="file"
// // //                           required
// // //                           multiple
// // //                           accept=".pdf,application/pdf"
// // //                           ref={pdfInputRef}
// // //                           className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
// // //                           onChange={handleFileChange}
// // //                         />
// // //                         <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// // //                           <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
// // //                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// // //                             {pdfSelectedCount > 0 ? `${pdfSelectedCount} files selected` : 'Click or drag PDFs here'}
// // //                           </span>
// // //                         </div>
// // //                       </div>
// // //                       {/* Language selection for each file */}
// // //                       {newFileData.files.map((fileData, index) => (
// // //                         <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
// // //                           <span className="text-sm font-bold text-gray-700 flex-1 truncate">
// // //                             {fileData.file.name}
// // //                           </span>
// // //                           <select
// // //                             required
// // //                             value={fileData.lang}
// // //                             onChange={e => {
// // //                               setNewFileData(prev => {
// // //                                 const updatedFiles = [...(prev.files || [])];
// // //                                 if (updatedFiles[index]) {
// // //                                   updatedFiles[index] = { ...updatedFiles[index], lang: e.target.value };
// // //                                 }
// // //                                 pdfSelectedRef.current = updatedFiles;
// // //                                 setPdfSelectedCount(updatedFiles.length);
// // //                                 return { ...prev, files: updatedFiles };
// // //                               });
// // //                             }}
// // //                             className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-400"
// // //                           >
// // //                             <option value="">Select Language</option>
// // //                             <option value="en">English</option>
// // //                             <option value="hi">Hindi</option>
// // //                             <option value="gu">Gujarati</option>
// // //                           </select>
// // //                         </div>
// // //                       ))}
// // //                     </div>
// // //                   )}
// // //                 </div>

// // //                 {/* Title */}
// // //                 <div className="space-y-2">
// // //                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
// // //                   <input
// // //                     type="text"
// // //                     required
// // //                     className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// // //                     placeholder="Display name"
// // //                     value={newFileData.title}
// // //                     onChange={e => setNewFileData(prev => ({ ...prev, title: e.target.value }))}
// // //                   />
// // //                 </div>

// // //                 {/* Description - video only */}
// // //                 {isVideoMode && (
// // //                   <div className="space-y-2">
// // //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                       Description
// // //                     </label>
// // //                     <textarea
// // //                       rows="3"
// // //                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// // //                       placeholder="What is this video about?"
// // //                       value={newFileData.description}
// // //                       onChange={e => setNewFileData(prev => ({ ...prev, description: e.target.value }))}
// // //                     />
// // //                   </div>
// // //                 )}

// // //                 {/* Folder - video only */}
// // //                 {isVideoMode && (
// // //                   <div className="space-y-2">
// // //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                       Target Folder
// // //                     </label>
// // //                     <select
// // //                       className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border border-transparent focus:border-indigo-400 transition-all appearance-none"
// // //                       value={newFileData.folder || currentVideoFolderId || ''}
// // //                       onChange={e => setNewFileData(prev => ({ ...prev, folder: e.target.value }))}
// // //                     >
// // //                       <option value="">Select folder...</option>
// // //                       {videoFolders.map(f => (
// // //                         <option key={f._id} value={f._id}>
// // //                           {f.name}
// // //                         </option>
// // //                       ))}
// // //                     </select>
// // //                   </div>
// // //                 )}

// // //                 {/* Thumbnail - video only */}
// // //                 {isVideoMode && (
// // //                   <div className="space-y-2">
// // //                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // //                       Thumbnail (optional)
// // //                     </label>
// // //                     {!thumbnailPreview ? (
// // //                       <div className="relative group">
// // //                         <input
// // //                           type="file"
// // //                           accept="image/*"
// // //                           className="absolute inset-0 opacity-0 cursor-pointer z-10"
// // //                           onChange={handleThumbnailChange}
// // //                         />
// // //                         <div className="w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// // //                           <Upload className="text-gray-400 group-hover:text-indigo-500" size={28} />
// // //                           <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// // //                             Choose thumbnail
// // //                           </span>
// // //                         </div>
// // //                       </div>
// // //                     ) : (
// // //                       <div className="relative rounded-2xl overflow-hidden border border-gray-200">
// // //                         <img
// // //                           src={thumbnailPreview}
// // //                           alt="Thumbnail preview"
// // //                           className="w-full h-40 object-cover"
// // //                         />
// // //                         <button
// // //                           type="button"
// // //                           onClick={() => {
// // //                             setNewFileData(prev => ({ ...prev, thumbnail: null }));
// // //                             setThumbnailPreview(null);
// // //                           }}
// // //                           className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow"
// // //                         >
// // //                           <X size={16} />
// // //                         </button>
// // //                       </div>
// // //                     )}
// // //                   </div>
// // //                 )}

// // //                 {/* Progress */}
// // //                 {uploading && (
// // //                   <div className="space-y-3 pt-2">
// // //                     <div className="flex justify-between text-xs font-bold">
// // //                       <span className="capitalize">{uploadStatus}...</span>
// // //                       <span>{uploadProgress}%</span>
// // //                     </div>
// // //                     <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
// // //                       <motion.div
// // //                         className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
// // //                         initial={{ width: 0 }}
// // //                         animate={{ width: `${uploadProgress}%` }}
// // //                         transition={{ duration: 0.4 }}
// // //                       />
// // //                     </div>

// // //                     {uploadStatus === 'processing' && (
// // //                       <p className="text-xs text-amber-700 flex items-center gap-2">
// // //                         <Loader2 className="animate-spin" size={14} />
// // //                         Finalizing upload (HLS conversion may be running)...
// // //                       </p>
// // //                     )}

// // //                     {uploadStatus === 'done' && (
// // //                       <p className="text-xs text-green-700 flex items-center gap-2">
// // //                         <CheckCircle size={14} />
// // //                         Upload completed successfully!
// // //                       </p>
// // //                     )}
// // //                   </div>
// // //                 )}

// // //                 <button
// // //                   type="submit"
// // //                   disabled={
// // //                     uploading ||
// // //                     (isVideoMode
// // //                       ? !newFileData.file
// // //                       : pdfSelectedCount === 0)
// // //                   }
// // //                   className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 hover:bg-gray-800 transition-all"
// // //                 >
// // //                   {uploading ? 'Uploading...' : 'Start Upload'}
// // //                 </button>
// // //               </form>
// // //             </motion.div>
// // //           </div>
// // //         )}
// // //       </AnimatePresence>

// // //       {/* Video Preview Modal */}
// // //       <AnimatePresence>
// // //         {selectedVideo && !isSelectionMode && (
// // //           <motion.div
// // //             initial={{ opacity: 0 }}
// // //             animate={{ opacity: 1 }}
// // //             exit={{ opacity: 0 }}
// // //             className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl"
// // //             onClick={() => setSelectedVideo(null)}
// // //           >
// // //             <motion.div
// // //               initial={{ scale: 0.9, opacity: 0 }}
// // //               animate={{ scale: 1, opacity: 1 }}
// // //               exit={{ scale: 0.9, opacity: 0 }}
// // //               className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
// // //               onClick={e => e.stopPropagation()}
// // //             >
// // //               <button
// // //                 onClick={() => setSelectedVideo(null)}
// // //                 className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-red-600/80 p-3 rounded-full transition-all text-white border border-white/30 backdrop-blur-md shadow-lg"
// // //               >
// // //                 <X size={24} />
// // //               </button>

// // //               <div className="w-full h-full relative">
// // //                 {!isVideoReady && (
// // //                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 pointer-events-none">
// // //                     <Loader2 className="animate-spin text-white" size={48} />
// // //                     <p className="mt-4 text-white font-medium">Loading video...</p>
// // //                   </div>
// // //                 )}

// // //                 <video
// // //                   ref={videoRef}
// // //                   className="video-js vjs-big-play-centered vjs-fill w-full h-full"
// // //                   controls
// // //                   autoPlay={false}
// // //                   muted
// // //                   playsInline
// // //                   crossOrigin="anonymous"
// // //                 />
// // //               </div>

// // //               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
// // //                 {selectedVideo.title}
// // //               </div>
// // //             </motion.div>
// // //           </motion.div>
// // //         )}
// // //       </AnimatePresence>

// // //       {/* PDF Preview Modal */}
// // //       <AnimatePresence>
// // //         {selectedPdf && !isSelectionMode && (
// // //           <motion.div
// // //             initial={{ opacity: 0 }}
// // //             animate={{ opacity: 1 }}
// // //             exit={{ opacity: 0 }}
// // //             className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-6 backdrop-blur-xl"
// // //             onClick={() => setSelectedPdf(null)}
// // //           >
// // //             <motion.div
// // //               initial={{ scale: 0.92, opacity: 0 }}
// // //               animate={{ scale: 1, opacity: 1 }}
// // //               exit={{ scale: 0.92, opacity: 0 }}
// // //               className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
// // //               onClick={e => e.stopPropagation()}
// // //             >
// // //               <button
// // //                 onClick={() => setSelectedPdf(null)}
// // //                 className="absolute top-4 right-4 z-50 bg-gray-900/80 hover:bg-red-600/90 p-3 rounded-full transition-all text-white shadow-lg"
// // //               >
// // //                 <X size={24} />
// // //               </button>

// // //               <div className="w-full h-full pt-16 bg-gray-50 overflow-auto p-4">
// // //                 {(() => {
                  
// // //                   const rawPath =
// // //                     selectedPdf.path ||
// // //                     selectedPdf.url ||
// // //                     selectedPdf.filename ||
// // //                     selectedPdf.filePath ||
// // //                     selectedPdf.location ||
// // //                     '';

// // //                   const pdfUrl = joinUrl(API_URL, rawPath);
                    
// // //                   console.log("Selected PDF full object:", selectedPdf);
// // //                   console.log("Final PDF URL:", pdfUrl);

// // //                   if (!pdfUrl || pdfUrl === API_URL) {
// // //                     return (
// // //                       <div className="flex items-center justify-center h-full text-red-600 font-medium p-8 text-center">
// // //                         PDF path not found or invalid. Check console.
// // //                       </div>
// // //                     );
// // //                   }

// // //                   const token = localStorage.getItem('token') || '';

// // //                   return (
// // //                     <Document
// // //                       file={{
// // //                         url: pdfUrl,
// // //                         httpHeaders: {
// // //                           Authorization: token ? `Bearer ${token}` : '',
// // //                         },
// // //                       }}
// // //                       onLoadSuccess={() => console.log('PDF loaded successfully!')}
// // //                       onLoadError={(err) => {
// // //                         console.error('PDF load error:', err);
// // //                       }}
// // //                       loading={
// // //                         <div className="flex flex-col items-center justify-center h-full text-gray-600">
// // //                           <Loader2 className="animate-spin mb-4" size={48} />
// // //                           <p>Loading PDF... Please wait</p>
// // //                         </div>
// // //                       }
// // //                       error={
// // //                         <div className="flex flex-col items-center justify-center h-full text-red-600 p-8 text-center">
// // //                           <p className="mb-4 text-lg font-medium">Failed to load PDF</p>
// // //                           <p className="mb-6">It may be still processing or require authentication.</p>
// // //                           <a
// // //                             href={pdfUrl}
// // //                             target="_blank"
// // //                             rel="noopener noreferrer"
// // //                             className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
// // //                           >
// // //                             <Download size={18} /> Download PDF
// // //                           </a>
// // //                         </div>
// // //                       }
// // //                     >
// // //                       <Page
// // //                         pageNumber={1}
// // //                         width={Math.min(900, window.innerWidth - 120)}
// // //                         renderTextLayer={false}
// // //                         renderAnnotationLayer={false}
// // //                       />
// // //                     </Document>
// // //                   );
// // //                 })()}
// // //               </div>

// // //               <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
// // //                 {selectedPdf.title || 'PDF Preview'}
// // //               </div>
// // //             </motion.div>
// // //           </motion.div>
// // //         )}
// // //       </AnimatePresence>
// // //     </div>
// // //   );
// // // };

// // // export default MediaLibrary;




// // // // import React, { useState, useEffect, useMemo, useRef } from 'react';
// // // // import api from '../../services/api';
// // // // import {
// // // //     Folder,
// // // //     Video,
// // // //     FileText,
// // // //     Plus,
// // // //     Trash2,
// // // //     ChevronRight,
// // // //     Search,
// // // //     Upload,
// // // //     X,
// // // //     FolderPlus,
// // // //     MoreVertical,
// // // //     Download,
// // // //     File,
// // // //     ChevronLeft,
// // // //     Loader2,
// // // //     Play,
// // // //     CheckCircle
// // // // } from 'lucide-react';
// // // // import { motion, AnimatePresence } from 'framer-motion';
// // // // import { v4 as uuidv4 } from 'uuid';
// // // // import videojs from 'video.js';
// // // // import 'video.js/dist/video-js.css';

// // // // const API_URL = import.meta.env.VITE_API_URL;

// // // // const CHUNK_SIZE = 5 * 1024 * 1024;

// // // // const joinUrl = (base, path) => {
// // // //     if (!path) return base;
// // // //     const cleanBase = base.replace(/\/+$/, '');
// // // //     const cleanPath = path.replace(/^\/+/, '');
// // // //     return `${cleanBase}/${cleanPath}`;
// // // // };

// // // // const MediaLibrary = ({ type = 'video', onSelect }) => {
// // // //     // ── Common states ───────────────────────────────────────
// // // //     const [loading, setLoading] = useState(true);
// // // //     const [searchTerm, setSearchTerm] = useState('');
// // // //     const [uploading, setUploading] = useState(false);
// // // //     const [showUploadModal, setShowUploadModal] = useState(false);
// // // //     const [showNewFolderModal, setShowNewFolderModal] = useState(false);
// // // //     const [newFolderName, setNewFolderName] = useState('');
// // // //     const [newFolderDesc, setNewFolderDesc] = useState('');
// // // //     const [creatingFolder, setCreatingFolder] = useState(false);

// // // //     // ── PDF mode states (flat structure + dummy folder markers) ──
// // // //     const [pdfFiles, setPdfFiles] = useState([]);
// // // //     const [currentPdfPath, setCurrentPdfPath] = useState('/');

// // // //     // ── VIDEO mode states (folder → videos hierarchy) ───────
// // // //     const [videoFolders, setVideoFolders] = useState([]);       // root folders
// // // //     const [videosInFolder, setVideosInFolder] = useState([]);   // videos in current folder
// // // //     const [currentVideoFolderId, setCurrentVideoFolderId] = useState(null); // null = root

// // // //     // ── Upload form states (used by both, but mostly video now) ──
// // // //     const [newFileData, setNewFileData] = useState({
// // // //         title: '', description: '', file: null, folder: '', thumbnail: null
// // // //     });
// // // //     const [thumbnailPreview, setThumbnailPreview] = useState(null);
// // // //     const [uploadProgress, setUploadProgress] = useState(0);
// // // //     const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, processing, done, error

// // // //     // ── Video Player states ──
// // // //     const [selectedVideo, setSelectedVideo] = useState(null);
// // // //     const videoRef = useRef(null);
// // // //     const playerRef = useRef(null);
// // // //     // Near other states
// // // // const [isVideoReady, setIsVideoReady] = useState(false);

// // // //     const isVideoMode = type === 'video';
// // // //     const endpoint = '/admin/pdf-library';

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Fetch data
// // // //     // ─────────────────────────────────────────────────────────

// // // //     useEffect(() => {
// // // //         if (isVideoMode) {
// // // //             if (currentVideoFolderId) {
// // // //                 fetchVideosInFolder(currentVideoFolderId);
// // // //             } else {
// // // //                 fetchVideoRootFolders();
// // // //             }
// // // //         } else {
// // // //             fetchPdfFiles();
// // // //         }
// // // //     }, [type, currentVideoFolderId, currentPdfPath]);

// // // //     const fetchVideoRootFolders = async () => {
// // // //         setLoading(true);
// // // //         try {
// // // //             const res = await api.get(`${API_URL}/api/v1/admin/folders`);
// // // //             setVideoFolders(res.data?.data || []);
// // // //             setVideosInFolder([]);
// // // //         } catch (err) {
// // // //             console.error('Failed to load video folders:', err);
// // // //         } finally {
// // // //             setLoading(false);
// // // //         }
// // // //     };

// // // //     const fetchVideosInFolder = async (folderId) => {
// // // //         setLoading(true);
// // // //         try {
// // // //             const res = await api.get(`${API_URL}/api/v1/admin/folders/${folderId}/videos`);
// // // //             const videos = res.data?.data || [];
// // // //             console.log("Fetching video from Api:---", videos)
// // // //             setVideosInFolder(res.data?.data || []);
// // // //         } catch (err) {
// // // //             console.error('Failed to load videos in folder:', err);
// // // //         } finally {
// // // //             setLoading(false);
// // // //         }
// // // //     };

// // // //     const fetchPdfFiles = async () => {
// // // //         setLoading(true);
// // // //         try {
// // // //             const response = await api.get(endpoint);
// // // //             setPdfFiles(response.data.data || []);
// // // //         } catch (error) {
// // // //             console.error('Failed to fetch PDFs:', error);
// // // //         } finally {
// // // //             setLoading(false);
// // // //         }
// // // //     };

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // PDF folder logic
// // // //     // ─────────────────────────────────────────────────────────

// // // //     const { currentPdfFolders, currentPdfVisibleFiles } = useMemo(() => {
// // // //         if (isVideoMode) {
// // // //             return { currentPdfFolders: [], currentPdfVisibleFiles: [] };
// // // //         }

// // // //         const folders = new Set();
// // // //         const contentFiles = [];

// // // //         pdfFiles.forEach(file => {
// // // //             const folderPath = file.folder || '/';
// // // //             if (folderPath === currentPdfPath) {
// // // //                 contentFiles.push(file);
// // // //             } else if (folderPath.startsWith(currentPdfPath === '/' ? '/' : currentPdfPath + '/')) {
// // // //                 const remaining = folderPath.slice(currentPdfPath === '/' ? 1 : currentPdfPath.length + 1);
// // // //                 const subFolder = remaining.split('/')[0];
// // // //                 if (subFolder) folders.add(subFolder);
// // // //             }
// // // //         });

// // // //         const visible = contentFiles.filter(f =>
// // // //             !f.title.includes('Folder Marker') &&
// // // //             !(f.filename || '').includes('folder-marker')
// // // //         );

// // // //         let filtered = visible;
// // // //         if (searchTerm) {
// // // //             filtered = pdfFiles.filter(f =>
// // // //                 f.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
// // // //                 !f.title.includes('Folder Marker') &&
// // // //                 !(f.filename || '').includes('folder-marker')
// // // //             );
// // // //         }

// // // //         return {
// // // //             currentPdfFolders: Array.from(folders).sort(),
// // // //             currentPdfVisibleFiles: searchTerm ? filtered : visible
// // // //         };
// // // //     }, [pdfFiles, currentPdfPath, searchTerm, isVideoMode]);

// // // //     const handlePdfFolderClick = (folderName) => {
// // // //         const newPath = currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`;
// // // //         setCurrentPdfPath(newPath);
// // // //     };

// // // //     const handlePdfBack = () => {
// // // //         if (currentPdfPath === '/') return;
// // // //         const parts = currentPdfPath.split('/').filter(Boolean);
// // // //         parts.pop();
// // // //         setCurrentPdfPath('/' + parts.join('/'));
// // // //     };

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Folder creation - NOW SUPPORTS VIDEO + PDF
// // // //     // ─────────────────────────────────────────────────────────

// // // //     const createFolder = async (folderName) => {
// // // //         if (!folderName.trim()) return false;

// // // //         setCreatingFolder(true);

// // // //         try {
// // // //             if (isVideoMode) {
// // // //                 const response = await api.post(`${API_URL}/api/v1/admin/folders`, {
// // // //                     name: folderName.trim(),
// // // //                     parent: currentVideoFolderId || null
// // // //                 });
// // // //                 console.log("video data is... :-", response);
// // // //                 await fetchVideoRootFolders();

// // // //                 if (response.data?._id) {
// // // //                     setCurrentVideoFolderId(response.data._id);
// // // //                 }

// // // //                 return true;
// // // //             } else {
// // // //                 const formData = new FormData();

// // // //                 const minimalPdf = `%PDF-1.3
// // // // 1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
// // // // 2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
// // // // 3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 3 3] >> endobj
// // // // xref
// // // // 0 4
// // // // 0000000000 65535 f 
// // // // 0000000015 00000 n 
// // // // 0000000079 00000 n 
// // // // 0000000128 00000 n 
// // // // trailer << /Size 4 /Root 1 0 R >>
// // // // startxref
// // // // 178
// // // // %%EOF`;

// // // //                 const dummyBlob = new Blob([minimalPdf], { type: 'application/pdf' });
// // // //                 const safeName = folderName.replace(/[^a-zA-Z0-9-_]/g, '_');
// // // //                 const dummyFilename = `folder-marker-${safeName}.pdf`;

// // // //                 formData.append('pdf', dummyBlob, dummyFilename);
// // // //                 formData.append('title', `Folder Marker: ${folderName} (do not delete)`);
// // // //                 formData.append('folder', currentPdfPath === '/' ? `/${folderName}` : `${currentPdfPath}/${folderName}`);

// // // //                 await api.post(endpoint, formData, {
// // // //                     headers: { 'Content-Type': 'multipart/form-data' }
// // // //                 });

// // // //                 await fetchPdfFiles();
// // // //                 return true;
// // // //             }
// // // //         } catch (err) {
// // // //             console.error('Folder creation failed:', err);
// // // //             alert('Failed to create folder. Check console for details.');
// // // //             return false;
// // // //         } finally {
// // // //             setCreatingFolder(false);
// // // //         }
// // // //     };

// // // //     const handleCreateFolder = async (e) => {
// // // //         e.preventDefault();
// // // //         if (!newFolderName.trim()) {
// // // //             alert("Please enter a folder name");
// // // //             return;
// // // //         }

// // // //         const success = await createFolder(newFolderName);

// // // //         if (success) {
// // // //             if (!isVideoMode) {
// // // //                 handlePdfFolderClick(newFolderName);
// // // //             }
// // // //             setNewFolderName('');
// // // //             setNewFolderDesc('');
// // // //             setShowNewFolderModal(false);
// // // //         }
// // // //     };

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Video Upload Logic (chunked + thumbnail) – FIXED & IMPROVED
// // // //     // ─────────────────────────────────────────────────────────

// // // //     const handleFileChange = (e) => {
// // // //         if (e.target.files?.[0]) {
// // // //             const file = e.target.files[0];
// // // //             setNewFileData(prev => ({ ...prev, file, title: prev.title || file.name.split('.')[0] }));
// // // //         }
// // // //     };

// // // //     const handleThumbnailChange = (e) => {
// // // //         if (e.target.files?.[0]) {
// // // //             const file = e.target.files[0];
// // // //             setNewFileData(prev => ({ ...prev, thumbnail: file }));
// // // //             setThumbnailPreview(URL.createObjectURL(file));
// // // //         }
// // // //     };

// // // //     const uploadVideo = async () => {
// // // //         if (!newFileData.file) return;

// // // //         setUploading(true);
// // // //         setUploadStatus('uploading');
// // // //         setUploadProgress(0);

// // // //         const uploadId = uuidv4();
// // // //         const totalChunks = Math.ceil(newFileData.file.size / CHUNK_SIZE);

// // // //         console.log(`Starting chunked upload: ${newFileData.file.name} (${totalChunks} chunks)`);

// // // //         try {
// // // //             // 1. Upload all chunks
// // // //             for (let i = 0; i < totalChunks; i++) {
// // // //                 const start = i * CHUNK_SIZE;
// // // //                 const end = Math.min(start + CHUNK_SIZE, newFileData.file.size);
// // // //                 const chunk = newFileData.file.slice(start, end);

// // // //                 const formData = new FormData();
// // // //                 formData.append('chunk', chunk, `chunk-${i}`);
// // // //                 formData.append('chunkIndex', i);
// // // //                 formData.append('uploadId', uploadId);
// // // //                 formData.append('totalChunks', totalChunks);
// // // //                 formData.append('fileName', newFileData.file.name);

// // // //                 await api.post(`${API_URL}/api/v1/admin/video-library/upload-chunk`, formData, {
// // // //                     headers: { 'Content-Type': 'multipart/form-data' }
// // // //                 });

// // // //                 setUploadProgress(Math.round(((i + 1) / totalChunks) * 100));
// // // //             }

// // // //             setUploadStatus('processing');

// // // //             // 2. Upload thumbnail (if provided)
// // // //             let thumbnailPath = null;
// // // //             if (newFileData.thumbnail) {
// // // //                 const thumbForm = new FormData();
// // // //                 thumbForm.append('thumbnail', newFileData.thumbnail);

// // // //                 const thumbRes = await api.post(
// // // //                     `${API_URL}/api/v1/admin/video-library/upload-thumbnail`,
// // // //                     thumbForm,
// // // //                     { headers: { 'Content-Type': 'multipart/form-data' } }
// // // //                 );

// // // //                 thumbnailPath = thumbRes.data.thumbnailPath;
// // // //             }

// // // //             // 3. Complete upload → merge chunks + start HLS processing
// // // //             await api.post(`${API_URL}/api/v1/admin/video-library/complete-upload`, {
// // // //                 uploadId,
// // // //                 fileName: newFileData.file.name,
// // // //                 title: newFileData.title.trim(),
// // // //                 description: newFileData.description || '',
// // // //                 totalChunks,
// // // //                 folderId: newFileData.folder || currentVideoFolderId || null,
// // // //                 thumbnailPath
// // // //             });

// // // //             setUploadStatus('done');

// // // //             // Refresh current view
// // // //             if (currentVideoFolderId) {
// // // //                 await fetchVideosInFolder(currentVideoFolderId);
// // // //             } else {
// // // //                 await fetchVideoRootFolders();
// // // //             }

// // // //             // Auto close modal after success
// // // //             setTimeout(() => {
// // // //                 setShowUploadModal(false);
// // // //                 setNewFileData({ title: '', description: '', file: null, folder: '', thumbnail: null });
// // // //                 setThumbnailPreview(null);
// // // //                 setUploadProgress(0);
// // // //                 setUploadStatus('idle');
// // // //             }, 2200);

// // // //         } catch (err) {
// // // //             console.error("Upload failed:", err.response?.data || err.message);
// // // //             setUploadStatus('error');
// // // //             alert("Upload failed – check console for details");
// // // //         } finally {
// // // //             setUploading(false);
// // // //         }
// // // //     };

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Upload handler (both video & pdf)
// // // //     // ─────────────────────────────────────────────────────────

// // // //     const handleUpload = async (e) => {
// // // //         e.preventDefault();
// // // //         if (!newFileData.file) return;

// // // //         if (isVideoMode) {
// // // //             await uploadVideo();
// // // //         } else {
// // // //             // PDF upload logic (your original code preserved)
// // // //             const formData = new FormData();
// // // //             formData.append('pdf', newFileData.file);
// // // //             formData.append('title', newFileData.title || newFileData.file.name);
// // // //             formData.append('folder', currentPdfPath);

// // // //             await api.post(endpoint, formData, {
// // // //                 headers: { 'Content-Type': 'multipart/form-data' },
// // // //             });

// // // //             await fetchPdfFiles();

// // // //             setShowUploadModal(false);
// // // //             setNewFileData({ title: '', folder: '', file: null });
// // // //             alert('PDF uploaded successfully!');
// // // //         }
// // // //     };


// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Video Player Initialization
// // // //     // ─────────────────────────────────────────────────────────

// // // //     // useEffect(() => {
// // // //     //     if (
// // // //     //         !selectedVideo ||
// // // //     //         !videoRef.current ||
// // // //     //         selectedVideo.status !== 'completed' ||
// // // //     //         !selectedVideo.hlsPath ||
// // // //     //         selectedVideo.hlsPath === 'pending'
// // // //     //     ) {
// // // //     //         return;
// // // //     //     }

// // // //     //     const src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;

// // // //     //     if (!playerRef.current) {
// // // //     //         playerRef.current = videojs(videoRef.current, {
// // // //     //             controls: true,
// // // //     //             autoplay: false,
// // // //     //             preload: 'auto',
// // // //     //             sources: [{
// // // //     //                 src,
// // // //     //                 type: 'application/x-mpegURL'
// // // //     //             }]
// // // //     //         });
// // // //     //     } else {
// // // //     //         playerRef.current.src({ src, type: 'application/x-mpegURL' });
// // // //     //     }

// // // //     //     return () => {
// // // //     //         if (playerRef.current) {
// // // //     //             playerRef.current.dispose();
// // // //     //             playerRef.current = null;
// // // //     //         }
// // // //     //     };
// // // //     // }, [selectedVideo]);


// // // //     useEffect(() => {
// // // //     if (
// // // //         !selectedVideo ||
// // // //         !videoRef.current ||
// // // //         selectedVideo.status !== 'completed' ||
// // // //         !selectedVideo.hlsPath ||
// // // //         selectedVideo.hlsPath === 'pending'
// // // //     ) {
// // // //         setIsVideoReady(false);
// // // //         return;
// // // //     }

// // // //     const src = `${API_URL}/${selectedVideo.hlsPath.replace(/^\/+/, '')}`;

// // // //     const player = videojs(videoRef.current, {
// // // //         controls: true,
// // // //         autoplay: false,          // ← change to true if you want auto-play
// // // //         preload: 'auto',
// // // //         sources: [{
// // // //             src,
// // // //             type: 'application/x-mpegURL'
// // // //         }]
// // // //     });

// // // //     playerRef.current = player;

// // // //     // Hide overlay when video can play
// // // //     const onCanPlay = () => {
// // // //         setIsVideoReady(true);
// // // //         console.log("Video is ready to play");
// // // //     };

// // // //     // Optional: also react to playing / waiting events
// // // //     player.on('canplay', onCanPlay);
// // // //     player.on('playing', () => setIsVideoReady(true));
// // // //     player.on('waiting', () => setIsVideoReady(false));     // show again if buffering later

// // // //     // Optional: clean up if you switch videos quickly
// // // //     player.on('dispose', () => {
// // // //         setIsVideoReady(false);
// // // //     });

// // // //     return () => {
// // // //         player.dispose();
// // // //         playerRef.current = null;
// // // //         setIsVideoReady(false);
// // // //     };
// // // // }, [selectedVideo]);

// // // //     // ─────────────────────────────────────────────────────────
// // // //     // Render
// // // //     // ─────────────────────────────────────────────────────────

// // // //     const showingVideoFolders = isVideoMode && !currentVideoFolderId;
// // // //     const showingVideos = isVideoMode && currentVideoFolderId;

// // // //     return (
// // // //         <div className="flex flex-col h-full bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
// // // //             {/* Header / Toolbar */}
// // // //             <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
// // // //                 <div className="flex items-center gap-4">
// // // //                     {(isVideoMode && currentVideoFolderId) || (!isVideoMode && currentPdfPath !== '/') ? (
// // // //                         <button
// // // //                             onClick={isVideoMode ? () => setCurrentVideoFolderId(null) : handlePdfBack}
// // // //                             className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-600"
// // // //                         >
// // // //                             <ChevronLeft size={20} />
// // // //                         </button>
// // // //                     ) : null}

// // // //                     <div className="flex flex-col">
// // // //                         <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">
// // // //                             {isVideoMode ? (showingVideoFolders ? 'Video Folders' : 'Videos') : 'PDF Library'}
// // // //                         </h3>
// // // //                         <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
// // // //                             {isVideoMode
// // // //                                 ? showingVideos
// // // //                                     ? videoFolders.find(f => f._id === currentVideoFolderId)?.name || '—'
// // // //                                     : '/'
// // // //                                 : currentPdfPath}
// // // //                         </p>
// // // //                     </div>
// // // //                 </div>

// // // //                 <div className="flex items-center gap-3">
// // // //                     <div className="relative">
// // // //                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
// // // //                         <input
// // // //                             type="text"
// // // //                             placeholder="Search library..."
// // // //                             className="pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-xl outline-none text-xs font-bold w-48 md:w-64 focus:border-indigo-400 transition-all"
// // // //                             value={searchTerm}
// // // //                             onChange={(e) => setSearchTerm(e.target.value)}
// // // //                         />
// // // //                     </div>

// // // //                     <button
// // // //                         onClick={() => setShowUploadModal(true)}
// // // //                         className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-all shadow-md shadow-gray-200"
// // // //                     >
// // // //                         <Upload size={14} strokeWidth={3} /> Upload
// // // //                     </button>

// // // //                     <button
// // // //                         onClick={() => setShowNewFolderModal(true)}
// // // //                         className="p-2.5 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-all"
// // // //                         title="Create new folder"
// // // //                     >
// // // //                         <FolderPlus size={18} />
// // // //                     </button>
// // // //                 </div>
// // // //             </div>

// // // //             {/* Main content area */}
// // // //             <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
// // // //                 {loading ? (
// // // //                     <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4">
// // // //                         <Loader2 className="animate-spin" size={40} />
// // // //                         <p className="text-sm font-bold uppercase tracking-widest">
// // // //                             {isVideoMode
// // // //                                 ? currentVideoFolderId ? 'Loading videos...' : 'Loading folders...'
// // // //                                 : 'Loading PDFs...'}
// // // //                         </p>
// // // //                     </div>
// // // //                 ) : (
// // // //                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
// // // //                         {/* VIDEO FOLDERS */}
// // // //                         {showingVideoFolders &&
// // // //                             Array.isArray(videoFolders) &&
// // // //                             videoFolders
// // // //                                 .filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase()))
// // // //                                 .map(folder => (
// // // //                                     <motion.div
// // // //                                         key={folder._id}
// // // //                                         initial={{ opacity: 0, y: 10 }}
// // // //                                         animate={{ opacity: 1, y: 0 }}
// // // //                                         onDoubleClick={() => setCurrentVideoFolderId(folder._id)}
// // // //                                         className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// // // //                                     >
// // // //                                         <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// // // //                                             <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// // // //                                         </div>
// // // //                                         <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">
// // // //                                             {folder.name}
// // // //                                         </span>
// // // //                                     </motion.div>
// // // //                                 ))}

// // // //                         {/* VIDEOS */}
// // // //                         {showingVideos &&
// // // //                             Array.isArray(videosInFolder) &&
// // // //                             videosInFolder
// // // //                                 .filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase()))
// // // //                                 .map(video => (
// // // //                                     <motion.div
// // // //                                         key={video._id}
// // // //                                         initial={{ opacity: 0, y: 10 }}
// // // //                                         animate={{ opacity: 1, y: 0 }}
// // // //                                         className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// // // //                                         onClick={() => {
// // // //                                             setSelectedVideo(video);
// // // //                                             console.log("Modal opened for video:", video.title);

// // // //                                             if (!video.hlsPath) {
// // // //                                                 console.warn("No hlsPath in this video – player will show error:", video);
// // // //                                                 // Optional: show message to user
// // // //                                                 alert("This video is still processing or has no playable format yet.");
// // // //                                             }
// // // //                                         }}
// // // //                                     >
// // // //                                         <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// // // //                                             <Video size={30} />
// // // //                                         </div>
// // // //                                         <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={video.title}>
// // // //                                             {video.title}
// // // //                                         </span>
// // // //                                         {video.duration && (
// // // //                                             <span className="text-[10px] font-bold text-gray-400 mt-1">
// // // //                                                 {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
// // // //                                             </span>
// // // //                                         )}
// // // //                                         {onSelect && (
// // // //                                             <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// // // //                                                 <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// // // //                                                     Select
// // // //                                                 </span>
// // // //                                             </div>
// // // //                                         )}
// // // //                                     </motion.div>
// // // //                                 ))}

// // // //                         {/* PDF FOLDERS */}
// // // //                         {!isVideoMode &&
// // // //                             currentPdfFolders.map(folder => (
// // // //                                 <motion.div
// // // //                                     key={folder}
// // // //                                     initial={{ opacity: 0, y: 10 }}
// // // //                                     animate={{ opacity: 1, y: 0 }}
// // // //                                     onDoubleClick={() => handlePdfFolderClick(folder)}
// // // //                                     className="group flex flex-col items-center p-4 rounded-3xl hover:bg-indigo-50/50 transition-all cursor-pointer border border-transparent hover:border-indigo-100"
// // // //                                 >
// // // //                                     <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all shadow-sm">
// // // //                                         <Folder size={32} fill="currentColor" fillOpacity={0.2} />
// // // //                                     </div>
// // // //                                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2">{folder}</span>
// // // //                                 </motion.div>
// // // //                             ))}

// // // //                         {/* PDF FILES */}
// // // //                         {!isVideoMode &&
// // // //                             currentPdfVisibleFiles.map(file => (
// // // //                                 <motion.div
// // // //                                     key={file._id}
// // // //                                     initial={{ opacity: 0, y: 10 }}
// // // //                                     animate={{ opacity: 1, y: 0 }}
// // // //                                     className="group relative flex flex-col items-center p-4 rounded-3xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 cursor-pointer"
// // // //                                     onClick={() => onSelect?.(file)}
// // // //                                 >
// // // //                                     <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-all shadow-sm">
// // // //                                         <FileText size={30} />
// // // //                                     </div>
// // // //                                     <span className="text-xs font-bold text-gray-700 text-center truncate w-full px-2" title={file.title}>
// // // //                                         {file.title}
// // // //                                     </span>
// // // //                                     <span className="text-[10px] font-bold text-gray-400 mt-1">
// // // //                                         {(file.size / 1024 / 1024).toFixed(1)} MB
// // // //                                     </span>

// // // //                                     {onSelect && (
// // // //                                         <div className="absolute bottom-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-y-[-4px]">
// // // //                                             <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
// // // //                                                 Select
// // // //                                             </span>
// // // //                                         </div>
// // // //                                     )}
// // // //                                 </motion.div>
// // // //                             ))}

// // // //                         {((showingVideoFolders && videoFolders.filter(f => !searchTerm || f.name?.toLowerCase().includes(searchTerm.toLowerCase())).length === 0) ||
// // // //                             (showingVideos && videosInFolder.filter(v => !searchTerm || v.title?.toLowerCase().includes(searchTerm.toLowerCase())).length === 0) ||
// // // //                             (!isVideoMode && currentPdfFolders.length === 0 && currentPdfVisibleFiles.length === 0)) && (
// // // //                                 <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300">
// // // //                                     <Search size={48} className="mb-4 opacity-20" />
// // // //                                     <p className="text-sm font-bold uppercase tracking-widest">No assets found</p>
// // // //                                 </div>
// // // //                             )}
// // // //                     </div>
// // // //                 )}
// // // //             </div>

// // // //             {/* New Folder Modal */}
// // // //             <AnimatePresence>
// // // //                 {showNewFolderModal && (
// // // //                     <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// // // //                         <motion.div
// // // //                             initial={{ opacity: 0 }}
// // // //                             animate={{ opacity: 1 }}
// // // //                             exit={{ opacity: 0 }}
// // // //                             onClick={() => setShowNewFolderModal(false)}
// // // //                             className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// // // //                         />
// // // //                         <motion.div
// // // //                             initial={{ opacity: 0, scale: 0.95, y: 20 }}
// // // //                             animate={{ opacity: 1, scale: 1, y: 0 }}
// // // //                             exit={{ opacity: 0, scale: 0.95, y: 20 }}
// // // //                             className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-gray-100"
// // // //                         >
// // // //                             <div className="flex items-center justify-between mb-8">
// // // //                                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// // // //                                     Create New {isVideoMode ? 'Video' : 'PDF'} Folder
// // // //                                 </h3>
// // // //                                 <button onClick={() => setShowNewFolderModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
// // // //                                     <X size={20} />
// // // //                                 </button>
// // // //                             </div>

// // // //                             <form onSubmit={handleCreateFolder} className="space-y-6">
// // // //                                 <div className="space-y-2">
// // // //                                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // // //                                         Folder Name
// // // //                                     </label>
// // // //                                     <input
// // // //                                         autoFocus
// // // //                                         required
// // // //                                         type="text"
// // // //                                         value={newFolderName}
// // // //                                         onChange={(e) => setNewFolderName(e.target.value)}
// // // //                                         className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// // // //                                         placeholder={isVideoMode ? "e.g. Product Demos 2025" : "e.g. 2025 Campaigns"}
// // // //                                     />
// // // //                                 </div>

// // // //                                 <div className="space-y-2">
// // // //                                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // // //                                         Description (optional)
// // // //                                     </label>
// // // //                                     <textarea
// // // //                                         rows="3"
// // // //                                         value={newFolderDesc}
// // // //                                         onChange={(e) => setNewFolderDesc(e.target.value)}
// // // //                                         className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// // // //                                         placeholder="What's in this folder?"
// // // //                                     />
// // // //                                 </div>

// // // //                                 <div className="flex gap-4">
// // // //                                     <button
// // // //                                         type="button"
// // // //                                         onClick={() => setShowNewFolderModal(false)}
// // // //                                         className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-200 transition-all"
// // // //                                     >
// // // //                                         Cancel
// // // //                                     </button>
// // // //                                     <button
// // // //                                         type="submit"
// // // //                                         disabled={creatingFolder || !newFolderName.trim()}
// // // //                                         className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest disabled:opacity-50 hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
// // // //                                     >
// // // //                                         {creatingFolder ? (
// // // //                                             <>
// // // //                                                 <Loader2 className="animate-spin" size={16} />
// // // //                                                 Creating...
// // // //                                             </>
// // // //                                         ) : 'Create Folder'}
// // // //                                     </button>
// // // //                                 </div>
// // // //                             </form>
// // // //                         </motion.div>
// // // //                     </div>
// // // //                 )}
// // // //             </AnimatePresence>

// // // //             {/* Upload Modal */}
// // // //             <AnimatePresence>
// // // //                 {showUploadModal && (
// // // //                     <div className="fixed inset-0 z-120 flex items-center justify-center p-4 overflow-hidden">
// // // //                         <motion.div
// // // //                             initial={{ opacity: 0 }}
// // // //                             animate={{ opacity: 1 }}
// // // //                             exit={{ opacity: 0 }}
// // // //                             onClick={() => setShowUploadModal(false)}
// // // //                             className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
// // // //                         />
// // // //                         <motion.div
// // // //                             initial={{ opacity: 0, scale: 0.95, y: 20 }}
// // // //                             animate={{ opacity: 1, scale: 1, y: 0 }}
// // // //                             exit={{ opacity: 0, scale: 0.95, y: 20 }}
// // // //                             className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
// // // //                         >
// // // //                             <div className="flex items-center justify-between mb-8">
// // // //                                 <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">
// // // //                                     Upload {isVideoMode ? 'Video' : 'PDF'}
// // // //                                 </h3>
// // // //                                 <button onClick={() => setShowUploadModal(false)} className="p-2 text-gray-400 hover:text-gray-900">
// // // //                                     <X size={20} />
// // // //                                 </button>
// // // //                             </div>

// // // //                             <form onSubmit={handleUpload} className="space-y-6">

// // // //                                 {/* File input */}
// // // //                                 <div className="space-y-2">
// // // //                                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
// // // //                                         {isVideoMode ? 'Video File' : 'PDF File'}
// // // //                                     </label>
// // // //                                     <div className="relative group">
// // // //                                         <input
// // // //                                             type="file"
// // // //                                             required
// // // //                                             accept={isVideoMode ? 'video/*' : 'application/pdf'}
// // // //                                             className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
// // // //                                             onChange={handleFileChange}
// // // //                                         />
// // // //                                         <div className="w-full px-6 py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// // // //                                             <Upload className="text-gray-400 group-hover:text-indigo-500 transition-colors" size={32} />
// // // //                                             <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">
// // // //                                                 {newFileData.file ? newFileData.file.name : `Click or drag ${type} here`}
// // // //                                             </span>
// // // //                                         </div>
// // // //                                     </div>
// // // //                                 </div>

// // // //                                 {/* Title */}
// // // //                                 <div className="space-y-2">
// // // //                                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
// // // //                                     <input
// // // //                                         type="text"
// // // //                                         required
// // // //                                         className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all"
// // // //                                         placeholder="Display name"
// // // //                                         value={newFileData.title}
// // // //                                         onChange={e => setNewFileData({ ...newFileData, title: e.target.value })}
// // // //                                     />
// // // //                                 </div>

// // // //                                 {/* Description – only video */}
// // // //                                 {isVideoMode && (
// // // //                                     <div className="space-y-2">
// // // //                                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Description</label>
// // // //                                         <textarea
// // // //                                             rows="3"
// // // //                                             className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm focus:border-indigo-400 border border-transparent transition-all resize-none"
// // // //                                             placeholder="What is this video about?"
// // // //                                             value={newFileData.description}
// // // //                                             onChange={e => setNewFileData({ ...newFileData, description: e.target.value })}
// // // //                                         />
// // // //                                     </div>
// // // //                                 )}

// // // //                                 {/* Folder – only video */}
// // // //                                 {isVideoMode && (
// // // //                                     <div className="space-y-2">
// // // //                                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Target Folder</label>
// // // //                                         <select
// // // //                                             className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm border border-transparent focus:border-indigo-400 transition-all appearance-none"
// // // //                                             value={newFileData.folder || currentVideoFolderId || ''}
// // // //                                             onChange={e => setNewFileData({ ...newFileData, folder: e.target.value })}
// // // //                                         >
// // // //                                             <option value="">Select folder...</option>
// // // //                                             {videoFolders.map(f => (
// // // //                                                 <option key={f._id} value={f._id}>
// // // //                                                     {f.name}
// // // //                                                 </option>
// // // //                                             ))}
// // // //                                         </select>
// // // //                                     </div>
// // // //                                 )}

// // // //                                 {/* Thumbnail – only video */}
// // // //                                 {isVideoMode && (
// // // //                                     <div className="space-y-2">
// // // //                                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Thumbnail (optional)</label>
// // // //                                         {!thumbnailPreview ? (
// // // //                                             <div className="relative group">
// // // //                                                 <input
// // // //                                                     type="file"
// // // //                                                     accept="image/*"
// // // //                                                     className="absolute inset-0 opacity-0 cursor-pointer z-10"
// // // //                                                     onChange={handleThumbnailChange}
// // // //                                                 />
// // // //                                                 <div className="w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-2 group-hover:bg-indigo-50 transition-all">
// // // //                                                     <Upload className="text-gray-400 group-hover:text-indigo-500" size={28} />
// // // //                                                     <span className="text-xs font-bold text-gray-500 group-hover:text-indigo-600">Choose thumbnail</span>
// // // //                                                 </div>
// // // //                                             </div>
// // // //                                         ) : (
// // // //                                             <div className="relative rounded-2xl overflow-hidden border border-gray-200">
// // // //                                                 <img
// // // //                                                     src={thumbnailPreview}
// // // //                                                     alt="Thumbnail preview"
// // // //                                                     className="w-full h-40 object-cover"
// // // //                                                 />
// // // //                                                 <button
// // // //                                                     type="button"
// // // //                                                     onClick={() => {
// // // //                                                         setNewFileData(prev => ({ ...prev, thumbnail: null }));
// // // //                                                         setThumbnailPreview(null);
// // // //                                                     }}
// // // //                                                     className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full shadow"
// // // //                                                 >
// // // //                                                     <X size={16} />
// // // //                                                 </button>
// // // //                                             </div>
// // // //                                         )}
// // // //                                     </div>
// // // //                                 )}

// // // //                                 {/* Progress */}
// // // //                                 {uploading && (
// // // //                                     <div className="space-y-3 pt-2">
// // // //                                         <div className="flex justify-between text-xs font-bold">
// // // //                                             <span className="capitalize">{uploadStatus}...</span>
// // // //                                             <span>{uploadProgress}%</span>
// // // //                                         </div>
// // // //                                         <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
// // // //                                             <motion.div
// // // //                                                 className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
// // // //                                                 initial={{ width: 0 }}
// // // //                                                 animate={{ width: `${uploadProgress}%` }}
// // // //                                                 transition={{ duration: 0.4 }}
// // // //                                             />
// // // //                                         </div>

// // // //                                         {uploadStatus === 'processing' && (
// // // //                                             <p className="text-xs text-amber-700 flex items-center gap-2">
// // // //                                                 <Loader2 className="animate-spin" size={14} />
// // // //                                                 Finalizing upload (HLS conversion may be running)...
// // // //                                             </p>
// // // //                                         )}

// // // //                                         {uploadStatus === 'done' && (
// // // //                                             <p className="text-xs text-green-700 flex items-center gap-2">
// // // //                                                 <CheckCircle size={14} />
// // // //                                                 Upload completed successfully!
// // // //                                             </p>
// // // //                                         )}
// // // //                                     </div>
// // // //                                 )}

// // // //                                 <button
// // // //                                     type="submit"
// // // //                                     disabled={uploading || !newFileData.file || (isVideoMode && !newFileData.folder && !currentVideoFolderId)}
// // // //                                     className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 hover:bg-gray-800 transition-all"
// // // //                                 >
// // // //                                     {uploading ? 'Uploading...' : 'Start Upload'}
// // // //                                 </button>
// // // //                             </form>
// // // //                         </motion.div>
// // // //                     </div>
// // // //                 )}
// // // //             </AnimatePresence>

// // // //             {/* ── VIDEO PLAYER MODAL ── */}
// // // //             <AnimatePresence>
// // // //                 {selectedVideo && (
// // // //                     <motion.div
// // // //                         initial={{ opacity: 0 }}
// // // //                         animate={{ opacity: 1 }}
// // // //                         exit={{ opacity: 0 }}
// // // //                         className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl"
// // // //                         onClick={() => setSelectedVideo(null)}
// // // //                     >
// // // //                         <motion.div
// // // //                             initial={{ scale: 0.9, opacity: 0 }}
// // // //                             animate={{ scale: 1, opacity: 1 }}
// // // //                             exit={{ scale: 0.9, opacity: 0 }}
// // // //                             className="relative w-full max-w-6xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
// // // //                             onClick={e => e.stopPropagation()}
// // // //                         >
// // // //                             {/* Close Button */}
// // // //                             <button
// // // //                                 onClick={() => setSelectedVideo(null)}
// // // //                                 className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-red-600/80 p-3 rounded-full transition-all text-white border border-white/30 backdrop-blur-md shadow-lg"
// // // //                             >
// // // //                                 <X size={24} />
// // // //                             </button>

// // // //                             {/* Video Player Container */}
// // // // <div className="w-full h-full relative">
// // // //     {/* Loading Overlay — only show when NOT ready */}
// // // //     {!isVideoReady && (
// // // //         <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 pointer-events-none">
// // // //             <Loader2 className="animate-spin text-white" size={48} />
// // // //             <p className="mt-4 text-white font-medium">Loading video...</p>
// // // //         </div>
// // // //     )}

// // // //     {/* Video Element */}
// // // //     <video
// // // //         ref={videoRef}
// // // //         className="video-js vjs-big-play-centered vjs-fill w-full h-full"
// // // //         controls
// // // //         autoPlay={false}           // or true if you want
// // // //         muted
// // // //         playsInline
// // // //         crossOrigin="anonymous"
// // // //     />
// // // // </div>

// // // //                             {/* Title Overlay */}
// // // //                             <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg text-white text-sm font-medium backdrop-blur-sm z-20">
// // // //                                 {selectedVideo.title}
// // // //                             </div>
// // // //                         </motion.div>
// // // //                     </motion.div>
// // // //                 )}
// // // //             </AnimatePresence>
// // // //         </div>
// // // //     );
// // // // };

// // // // export default MediaLibrary;

