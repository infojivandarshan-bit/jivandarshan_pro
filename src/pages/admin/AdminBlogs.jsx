import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Search,
  RefreshCcw,
  Plus,
  BookOpen,
  User,
  Calendar,
  ExternalLink,
  X,
  Edit,
  Save
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import { Trash2 } from 'lucide-react';
import { slugifyTitle } from '../../utils/slug';

const BASE_URL = import.meta.env.VITE_API_URL;

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
  { code: 'gu', label: 'ગુજરાતી', short: 'GU' }
];

const AdminBlogs = () => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);     // only your custom blogs
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [activeLang, setActiveLang] = useState('en');

  const [formData, setFormData] = useState({
    title: { en: '', hi: '', gu: '' },
    handle: { en: '', hi: '', gu: '' },
    summary_html: { en: '', hi: '', gu: '' },
    body_html: { en: '', hi: '', gu: '' },
    author: 'Admin',
    status: 'published',
    seo_title: { en: '', hi: '', gu: '' },
    seo_description: { en: '', hi: '', gu: '' }
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedBlogId, setSelectedBlogId] = useState(null);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/blogs');
      const data = res.data.data || res.data || [];
      setBlogs(data.map(b => ({ ...b, source: 'custom' }))); // source kept for future safety
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBlogs = blogs.filter(blog =>
    (blog.title?.en || blog.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (blog.author || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      title: { en: '', hi: '', gu: '' },
      handle: { en: '', hi: '', gu: '' },
      summary_html: { en: '', hi: '', gu: '' },
      body_html: { en: '', hi: '', gu: '' },
      author: 'Admin',
      status: 'published',
      seo_title: { en: '', hi: '', gu: '' },
      seo_description: { en: '', hi: '', gu: '' }
    });
    setSelectedFile(null);
    setPreviewUrl(null);
    setSelectedBlogId(null);
    setActiveLang('en');
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
    setIsModalOpen(true);
  };

  const openEditModal = (blog) => {
    // Normalize all multilingual fields
    const normalizeLangField = (value) => {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return {
          en: value.en || '',
          hi: value.hi || '',
          gu: value.gu || ''
        };
      }
      return { en: value || '', hi: '', gu: '' };
    };

    setFormData({
      title: normalizeLangField(blog.title),
      handle: normalizeLangField(blog.handle),
      summary_html: normalizeLangField(blog.summary_html),
      body_html: normalizeLangField(blog.body_html),
      author: blog.author || 'Admin',
      status: blog.status || 'published',
      seo_title: normalizeLangField(blog.seo_title),
      seo_description: normalizeLangField(blog.seo_description)
    });

    // Image preview
    if (blog.image?.src) {
      setPreviewUrl(
        blog.image.src.startsWith('http')
          ? blog.image.src
          : `${BASE_URL}${blog.image.src}`
      );
    } else {
      setPreviewUrl(null);
    }

    setSelectedFile(null);
    setSelectedBlogId(blog._id || blog.id);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleTextChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [activeLang]: value
      }
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const newPreview = URL.createObjectURL(file);
      setPreviewUrl(newPreview);
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formPayload = new FormData();

      ['title', 'handle', 'summary_html', 'body_html', 'seo_title', 'seo_description'].forEach(field => {
        ['en', 'hi', 'gu'].forEach(lang => {
          formPayload.append(`${field}[${lang}]`, formData[field][lang] || '');
        });
      });

      formPayload.append('author', formData.author);
      formPayload.append('status', formData.status);

      if (selectedFile) {
        formPayload.append('image', selectedFile);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      if (modalMode === 'create') {
        await api.post('/admin/blogs', formPayload, config);
      } else {
        await api.put(`/admin/blogs/${selectedBlogId}`, formPayload, config);
      }

      setIsModalOpen(false);
      resetForm();
      fetchBlogs();
    } catch (error) {
      console.error('Error saving blog:', error);
      alert('Failed to save blog. Check console for details.');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    try {
      await api.delete(`/admin/blogs/${id}`);
      setBlogs(prev => prev.filter(b => (b._id || b.id) !== id));
    } catch (error) {
      console.error('Failed to delete blog:', error);
      alert('Failed to delete blog.');
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const getLiveUrl = (blog) => {
    const slug = slugifyTitle(blog.handle?.en || blog.title?.en || 'blog');
    return `/blog/${slug}`;
  };

  const LangTab = ({ lang }) => (
    <button
      type="button"
      onClick={() => setActiveLang(lang.code)}
      className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
        activeLang === lang.code
          ? 'bg-gray-900 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {lang.short}
    </button>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
            Blogs
          </h1>
          <p className="text-gray-500 font-medium">
            Create & manage multilingual blog posts
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchBlogs}
            className="p-3 bg-white border border-gray-200 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
            disabled={loading}
          >
            <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          {hasPermission(user, 'blogs:create') && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
            >
              <Plus size={18} strokeWidth={3} />
              New Blog
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search blogs by title or author..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-black text-gray-500 uppercase tracking-widest border border-gray-100">
          {blogs.length} Blogs
        </div>
      </div>

      {/* Blog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-[2.5rem] border border-gray-100 animate-pulse h-80" />
          ))
        ) : filteredBlogs.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-[2.5rem] border border-gray-100">
            <BookOpen size={48} className="mx-auto text-gray-100 mb-4" />
            <p className="text-gray-500 font-bold text-lg">No blogs yet</p>
            <p className="text-gray-400 mt-2">Click "New Blog" to create your first post.</p>
          </div>
        ) : (
          filteredBlogs.map(blog => (
            <motion.div
              key={blog._id || blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-gray-200 transition-all duration-300"
            >
              <div className="aspect-[16/9] bg-gray-100 relative overflow-hidden">
                {blog.image?.src ? (
                  <img
                    src={
                      blog.image.src.startsWith('http')
                        ? blog.image.src
                        : `${BASE_URL}${blog.image.src}`
                    }
                    alt={blog.title?.en || blog.title || 'Blog image'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/640x360?text=Image+Error';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 italic bg-gray-50">
                    No Image
                  </div>
                )}

                {/* Status badge */}
                <div className="absolute top-4 right-4">
                  <span
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-black/10 ${
                      blog.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {blog.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
                  {blog.title?.en || blog.title || 'Untitled'}
                </h3>

                <div className="flex items-center gap-5 text-sm text-gray-600 mt-auto">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-gray-400" />
                    <span>{blog.author || 'Unknown'}</span>
                  </div>
                  {(blog.published_at || blog.created_at) && (
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span>
                        {new Date(blog.published_at || blog.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {hasPermission(user, 'blogs:update') && (
                      <button
                        onClick={() => openEditModal(blog)}
                        className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 text-sm font-semibold"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                    )}
                    {hasPermission(user, 'blogs:delete') && (
                      <button
                        onClick={() => deleteBlog(blog._id || blog.id)}
                        className="flex items-center gap-1.5 text-red-600 hover:text-red-800 text-sm font-semibold"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    )}
                  </div>

                  <a
                    href={getLiveUrl(blog)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-green-700 hover:text-green-900 font-semibold text-sm"
                  >
                    View Live
                    <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* CREATE / EDIT MODAL - unchanged (your fields are preserved) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white px-8 py-5 border-b flex items-center justify-between z-10 rounded-t-3xl">
              <h2 className="text-2xl font-black text-gray-900">
                {modalMode === 'create' ? 'Create New Blog' : 'Edit Blog'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={28} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              <div className="flex justify-center gap-3 mb-6">
                {LANGUAGES.map(lang => (
                  <LangTab key={lang.code} lang={lang} />
                ))}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Title *
                </label>
                <input
                  required
                  value={formData.title[activeLang] || ''}
                  onChange={e => handleTextChange('title', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  placeholder="Blog title in current language"
                />
              </div>

              {/* Handle / Slug */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Handle / Slug *
                </label>
                <input
                  required
                  value={formData.handle.en || ''}
                  onChange={(e) => {
                    if (activeLang === 'en') {
                      handleTextChange('handle', slugifyTitle(e.target.value));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (activeLang !== 'en' && e.key !== 'Tab' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                      e.preventDefault();
                    }
                  }}
                  className={`w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent ${
                    activeLang !== 'en' ? 'bg-gray-100 cursor-not-allowed opacity-70' : ''
                  }`}
                  placeholder="blog-slug-in-english"
                  readOnly={activeLang !== 'en'}
                />
                {activeLang !== 'en' && (
                  <p className="mt-1.5 text-xs text-gray-500 italic">
                    Slug is set in English only (used for clean URLs)
                  </p>
                )}
              </div>

              {/* Summary */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={formData.summary_html[activeLang] || ''}
                  onChange={e => handleTextChange('summary_html', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  placeholder="Short summary in current language..."
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Content (HTML supported)
                </label>
                <textarea
                  rows={10}
                  value={formData.body_html[activeLang] || ''}
                  onChange={e => handleTextChange('body_html', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
                  placeholder="<p>Write your blog content here...</p>"
                />
              </div>

              {/* Image + Author + Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Header Image
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
                  />
                  {previewUrl && (
                    <div className="mt-3">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-48 w-full object-cover rounded-xl border border-gray-200 shadow-sm"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Author
                  </label>
                  <input
                    value={formData.author}
                    onChange={e => setFormData(p => ({ ...p, author: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* SEO Section */}
              <div className="pt-8 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Search size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Search engine listing</h3>
                    <p className="text-xs text-gray-500">How this blog will appear in search results</p>
                  </div>
                </div>

                <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 space-y-6">
                  {/* SEO Title */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-sm font-semibold text-gray-700">
                        Page title
                      </label>
                      <span className={`text-[10px] font-bold uppercase tracking-tight ${
                        (formData.seo_title[activeLang] || '').length > 70 ? 'text-red-500' : 'text-gray-400'
                      }`}>
                        {(formData.seo_title[activeLang] || '').length} of 70 characters used
                      </span>
                    </div>
                    <input
                      value={formData.seo_title[activeLang] || ''}
                      onChange={e => handleTextChange('seo_title', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent bg-white shadow-sm"
                      placeholder="Custom page title for SEO..."
                    />
                  </div>

                  {/* SEO Description */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-sm font-semibold text-gray-700">
                        Meta description
                      </label>
                      <span className={`text-[10px] font-bold uppercase tracking-tight ${
                        (formData.seo_description[activeLang] || '').length > 160 ? 'text-red-500' : 'text-gray-400'
                      }`}>
                        {(formData.seo_description[activeLang] || '').length} of 160 characters used
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.seo_description[activeLang] || ''}
                      onChange={e => handleTextChange('seo_description', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent bg-white shadow-sm"
                      placeholder="Brief description for search results..."
                    />
                  </div>

                  {/* SEO Preview Tooltip / Hint */}
                  <div className="pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-2 font-medium italic">Preview:</p>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm max-w-2xl">
                      <h4 className="text-[#1a0dab] text-xl font-medium hover:underline cursor-pointer truncate">
                        {formData.seo_title[activeLang] || formData.title[activeLang] || 'Untitled Blog'}
                      </h4>
                      <p className="text-[#006621] text-sm truncate mb-1">
                        {window.location.origin}/blogs/{formData.handle.en || 'slug'}
                      </p>
                      <p className="text-[#545454] text-sm line-clamp-2">
                        {formData.seo_description[activeLang] || (formData.summary_html[activeLang] ? formData.summary_html[activeLang].replace(/<[^>]*>/g, '') : 'Add a description to see how it looks here.')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-3 border border-gray-300 rounded-2xl font-semibold text-gray-700 hover:bg-gray-50"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-wider hover:bg-gray-800 disabled:opacity-60 flex items-center gap-2"
                >
                  {submitting ? 'Saving...' : modalMode === 'create' ? 'Create Blog' : 'Update Blog'}
                  {!submitting && <Save size={18} />}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminBlogs;

// import React, { useState, useEffect } from 'react';
// import api from '../../services/api';
// import {
//   Search,
//   RefreshCcw,
//   Plus,
//   BookOpen,
//   User,
//   Calendar,
//   ExternalLink,
//   X,
//   Edit,
//   Save
// } from 'lucide-react';
// import { motion } from 'framer-motion';
// import { useAuth } from '../../context/AuthContext';
// import { hasPermission } from '../../utils/permissions';
// import { Trash2 } from 'lucide-react';

// const BASE_URL = import.meta.env.VITE_API_URL;

// const LANGUAGES = [
//   { code: 'en', label: 'English', short: 'EN' },
//   { code: 'hi', label: 'हिन्दी', short: 'HI' },
//   { code: 'gu', label: 'ગુજરાતી', short: 'GU' }
// ];

// const AdminBlogs = () => {
//   const { user } = useAuth();
//   const [blogs, setBlogs] = useState([]);     // only your custom blogs
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');

//   // Modal states
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [modalMode, setModalMode] = useState('create');
//   const [activeLang, setActiveLang] = useState('en');

//   const [formData, setFormData] = useState({
//     title: { en: '', hi: '', gu: '' },
//     handle: { en: '', hi: '', gu: '' },
//     summary_html: { en: '', hi: '', gu: '' },
//     body_html: { en: '', hi: '', gu: '' },
//     author: 'Admin',
//     status: 'published'
//   });

//   const [selectedFile, setSelectedFile] = useState(null);
//   const [previewUrl, setPreviewUrl] = useState(null);
//   const [submitting, setSubmitting] = useState(false);
//   const [selectedBlogId, setSelectedBlogId] = useState(null);

//   useEffect(() => {
//     fetchBlogs();
//   }, []);

//   const fetchBlogs = async () => {
//     setLoading(true);
//     try {
//       const res = await api.get('/admin/blogs');
//       const data = res.data.data || res.data || [];
//       setBlogs(data.map(b => ({ ...b, source: 'custom' }))); // source kept for future safety
//     } catch (error) {
//       console.error('Failed to fetch blogs:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const filteredBlogs = blogs.filter(blog =>
//     (blog.title?.en || blog.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
//     (blog.author || '').toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   const resetForm = () => {
//     setFormData({
//       title: { en: '', hi: '', gu: '' },
//       handle: { en: '', hi: '', gu: '' },
//       summary_html: { en: '', hi: '', gu: '' },
//       body_html: { en: '', hi: '', gu: '' },
//       author: 'Admin',
//       status: 'published'
//     });
//     setSelectedFile(null);
//     setPreviewUrl(null);
//     setSelectedBlogId(null);
//     setActiveLang('en');
//   };

//   const openCreateModal = () => {
//     resetForm();
//     setModalMode('create');
//     setIsModalOpen(true);
//   };

//   const openEditModal = (blog) => {
//     // Normalize all multilingual fields
//     const normalizeLangField = (value) => {
//       if (value && typeof value === 'object' && !Array.isArray(value)) {
//         return {
//           en: value.en || '',
//           hi: value.hi || '',
//           gu: value.gu || ''
//         };
//       }
//       return { en: value || '', hi: '', gu: '' };
//     };

//     setFormData({
//       title: normalizeLangField(blog.title),
//       handle: normalizeLangField(blog.handle),
//       summary_html: normalizeLangField(blog.summary_html),
//       body_html: normalizeLangField(blog.body_html),
//       author: blog.author || 'Admin',
//       status: blog.status || 'published'
//     });

//     // Image preview
//     if (blog.image?.src) {
//       setPreviewUrl(
//         blog.image.src.startsWith('http')
//           ? blog.image.src
//           : `${BASE_URL}${blog.image.src}`
//       );
//     } else {
//       setPreviewUrl(null);
//     }

//     setSelectedFile(null);
//     setSelectedBlogId(blog._id || blog.id);
//     setModalMode('edit');
//     setIsModalOpen(true);
//   };

//   const handleTextChange = (field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       [field]: {
//         ...prev[field],
//         [activeLang]: value
//       }
//     }));
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       if (previewUrl) URL.revokeObjectURL(previewUrl);
//       const newPreview = URL.createObjectURL(file);
//       setPreviewUrl(newPreview);
//       setSelectedFile(file);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSubmitting(true);

//     try {
//       const formPayload = new FormData();

//       ['title', 'handle', 'summary_html', 'body_html'].forEach(field => {
//         ['en', 'hi', 'gu'].forEach(lang => {
//           formPayload.append(`${field}[${lang}]`, formData[field][lang] || '');
//         });
//       });

//       formPayload.append('author', formData.author);
//       formPayload.append('status', formData.status);

//       if (selectedFile) {
//         formPayload.append('image', selectedFile);
//       }

//       const config = {
//         headers: { 'Content-Type': 'multipart/form-data' }
//       };

//       if (modalMode === 'create') {
//         await api.post('/admin/blogs', formPayload, config);
//       } else {
//         await api.put(`/admin/blogs/${selectedBlogId}`, formPayload, config);
//       }

//       setIsModalOpen(false);
//       resetForm();
//       fetchBlogs();
//     } catch (error) {
//       console.error('Error saving blog:', error);
//       alert('Failed to save blog. Check console for details.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const deleteBlog = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this blog?')) return;
//     try {
//       await api.delete(`/admin/blogs/${id}`);
//       setBlogs(prev => prev.filter(b => (b._id || b.id) !== id));
//     } catch (error) {
//       console.error('Failed to delete blog:', error);
//       alert('Failed to delete blog.');
//     }
//   };

//   useEffect(() => {
//     return () => {
//       if (previewUrl) URL.revokeObjectURL(previewUrl);
//     };
//   }, [previewUrl]);

//   const getLiveUrl = (blog) => {
//     // Adjust this according to your actual frontend blog route
//     const slug = blog.handle?.en || 'blog';
//     return `/blogs/${slug}`;
//   };

//   const LangTab = ({ lang }) => (
//     <button
//       type="button"
//       onClick={() => setActiveLang(lang.code)}
//       className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
//         activeLang === lang.code
//           ? 'bg-gray-900 text-white'
//           : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
//       }`}
//     >
//       {lang.short}
//     </button>
//   );

//   return (
//     <div className="space-y-8">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
//             Blogs
//           </h1>
//           <p className="text-gray-500 font-medium">
//             Create & manage multilingual blog posts
//           </p>
//         </div>
//         <div className="flex items-center gap-3">
//           <button
//             onClick={fetchBlogs}
//             className="p-3 bg-white border border-gray-200 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
//             disabled={loading}
//           >
//             <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
//           </button>
//           {hasPermission(user, 'blogs:create') && (
//             <button
//               onClick={openCreateModal}
//               className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
//             >
//               <Plus size={18} strokeWidth={3} />
//               New Blog
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Search */}
//       <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
//         <div className="relative flex-1 w-full">
//           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//           <input
//             type="text"
//             placeholder="Search blogs by title or author..."
//             className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//         </div>
//         <div className="px-4 py-2 bg-gray-50 rounded-xl text-xs font-black text-gray-500 uppercase tracking-widest border border-gray-100">
//           {blogs.length} Blogs
//         </div>
//       </div>

//       {/* Blog Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {loading ? (
//           Array(6).fill(0).map((_, i) => (
//             <div key={i} className="bg-white rounded-[2.5rem] border border-gray-100 animate-pulse h-80" />
//           ))
//         ) : filteredBlogs.length === 0 ? (
//           <div className="col-span-full py-16 text-center bg-white rounded-[2.5rem] border border-gray-100">
//             <BookOpen size={48} className="mx-auto text-gray-100 mb-4" />
//             <p className="text-gray-500 font-bold text-lg">No blogs yet</p>
//             <p className="text-gray-400 mt-2">Click "New Blog" to create your first post.</p>
//           </div>
//         ) : (
//           filteredBlogs.map(blog => (
//             <motion.div
//               key={blog._id || blog.id}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-gray-200 transition-all duration-300"
//             >
//               <div className="aspect-[16/9] bg-gray-100 relative overflow-hidden">
//                 {blog.image?.src ? (
//                   <img
//                     src={
//                       blog.image.src.startsWith('http')
//                         ? blog.image.src
//                         : `${BASE_URL}${blog.image.src}`
//                     }
//                     alt={blog.title?.en || blog.title || 'Blog image'}
//                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
//                     onError={(e) => {
//                       e.target.onerror = null;
//                       e.target.src = 'https://placehold.co/640x360?text=Image+Error';
//                     }}
//                   />
//                 ) : (
//                   <div className="w-full h-full flex items-center justify-center text-gray-300 italic bg-gray-50">
//                     No Image
//                   </div>
//                 )}

//                 {/* Status badge */}
//                 <div className="absolute top-4 right-4">
//                   <span
//                     className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-black/10 ${
//                       blog.status === 'published'
//                         ? 'bg-green-100 text-green-800'
//                         : 'bg-red-100 text-red-800'
//                     }`}
//                   >
//                     {blog.status === 'published' ? 'Published' : 'Draft'}
//                   </span>
//                 </div>
//               </div>

//               <div className="p-6 flex flex-col flex-1">
//                 <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
//                   {blog.title?.en || blog.title || 'Untitled'}
//                 </h3>

//                 <div className="flex items-center gap-5 text-sm text-gray-600 mt-auto">
//                   <div className="flex items-center gap-2">
//                     <User size={16} className="text-gray-400" />
//                     <span>{blog.author || 'Unknown'}</span>
//                   </div>
//                   {(blog.published_at || blog.created_at) && (
//                     <div className="flex items-center gap-2">
//                       <Calendar size={16} className="text-gray-400" />
//                       <span>
//                         {new Date(blog.published_at || blog.created_at).toLocaleDateString()}
//                       </span>
//                     </div>
//                   )}
//                 </div>

//                 <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
//                   <div className="flex items-center gap-3">
//                     {hasPermission(user, 'blogs:update') && (
//                       <button
//                         onClick={() => openEditModal(blog)}
//                         className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 text-sm font-semibold"
//                       >
//                         <Edit size={16} />
//                         Edit
//                       </button>
//                     )}
//                     {hasPermission(user, 'blogs:delete') && (
//                       <button
//                         onClick={() => deleteBlog(blog._id || blog.id)}
//                         className="flex items-center gap-1.5 text-red-600 hover:text-red-800 text-sm font-semibold"
//                       >
//                         <Trash2 size={16} />
//                         Delete
//                       </button>
//                     )}
//                   </div>

//                   <a
//                     href={getLiveUrl(blog)}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="flex items-center gap-2 text-green-700 hover:text-green-900 font-semibold text-sm"
//                   >
//                     View Live
//                     <ExternalLink size={16} />
//                   </a>
//                 </div>
//               </div>
//             </motion.div>
//           ))
//         )}
//       </div>

//       {/* CREATE / EDIT MODAL - unchanged (your fields are preserved) */}
//       {isModalOpen && (
//         <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
//           <motion.div
//             initial={{ scale: 0.95, opacity: 0 }}
//             animate={{ scale: 1, opacity: 1 }}
//             className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
//           >
//             <div className="sticky top-0 bg-white px-8 py-5 border-b flex items-center justify-between z-10 rounded-t-3xl">
//               <h2 className="text-2xl font-black text-gray-900">
//                 {modalMode === 'create' ? 'Create New Blog' : 'Edit Blog'}
//               </h2>
//               <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
//                 <X size={28} />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit} className="p-8 space-y-8">
//               <div className="flex justify-center gap-3 mb-6">
//                 {LANGUAGES.map(lang => (
//                   <LangTab key={lang.code} lang={lang} />
//                 ))}
//               </div>

//               {/* Title */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                   Title *
//                 </label>
//                 <input
//                   required
//                   value={formData.title[activeLang] || ''}
//                   onChange={e => handleTextChange('title', e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
//                   placeholder="Blog title in current language"
//                 />
//               </div>

//               {/* Handle / Slug */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                   Handle / Slug *
//                 </label>
//                 <input
//                   required
//                   value={formData.handle.en || ''}
//                   onChange={(e) => {
//                     if (activeLang === 'en') {
//                       handleTextChange('handle', e.target.value);
//                     }
//                   }}
//                   onKeyDown={(e) => {
//                     if (activeLang !== 'en' && e.key !== 'Tab' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
//                       e.preventDefault();
//                     }
//                   }}
//                   className={`w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent ${
//                     activeLang !== 'en' ? 'bg-gray-100 cursor-not-allowed opacity-70' : ''
//                   }`}
//                   placeholder="blog-slug-in-english"
//                   readOnly={activeLang !== 'en'}
//                 />
//                 {activeLang !== 'en' && (
//                   <p className="mt-1.5 text-xs text-gray-500 italic">
//                     Slug is set in English only (used for clean URLs)
//                   </p>
//                 )}
//               </div>

//               {/* Summary */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                   Summary
//                 </label>
//                 <textarea
//                   rows={3}
//                   value={formData.summary_html[activeLang] || ''}
//                   onChange={e => handleTextChange('summary_html', e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
//                   placeholder="Short summary in current language..."
//                 />
//               </div>

//               {/* Body */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                   Content (HTML supported)
//                 </label>
//                 <textarea
//                   rows={10}
//                   value={formData.body_html[activeLang] || ''}
//                   onChange={e => handleTextChange('body_html', e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
//                   placeholder="<p>Write your blog content here...</p>"
//                 />
//               </div>

//               {/* Image + Author + Status */}
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div>
//                   <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                     Header Image
//                   </label>
//                   <input
//                     type="file"
//                     accept="image/jpeg,image/png,image/webp"
//                     onChange={handleFileChange}
//                     className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
//                   />
//                   {previewUrl && (
//                     <div className="mt-3">
//                       <img
//                         src={previewUrl}
//                         alt="Preview"
//                         className="max-h-48 w-full object-cover rounded-xl border border-gray-200 shadow-sm"
//                       />
//                     </div>
//                   )}
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                     Author
//                   </label>
//                   <input
//                     value={formData.author}
//                     onChange={e => setFormData(p => ({ ...p, author: e.target.value }))}
//                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-semibold text-gray-700 mb-1.5">
//                     Status
//                   </label>
//                   <select
//                     value={formData.status}
//                     onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}
//                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
//                   >
//                     <option value="published">Published</option>
//                     <option value="draft">Draft</option>
//                   </select>
//                 </div>
//               </div>

//               {/* Buttons */}
//               <div className="flex justify-end gap-4 pt-6 border-t">
//                 <button
//                   type="button"
//                   onClick={() => setIsModalOpen(false)}
//                   className="px-8 py-3 border border-gray-300 rounded-2xl font-semibold text-gray-700 hover:bg-gray-50"
//                   disabled={submitting}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={submitting}
//                   className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-wider hover:bg-gray-800 disabled:opacity-60 flex items-center gap-2"
//                 >
//                   {submitting ? 'Saving...' : modalMode === 'create' ? 'Create Blog' : 'Update Blog'}
//                   {!submitting && <Save size={18} />}
//                 </button>
//               </div>
//             </form>
//           </motion.div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AdminBlogs;