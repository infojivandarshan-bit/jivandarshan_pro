import React, { useEffect, useMemo, useState } from "react";
import { Plus, Image as ImageIcon, Edit2, Trash2, X, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";


const API_URL = import.meta.env.VITE_API_URL;

const emptyLang = { en: "", hi: "", gu: "" };

const AdminGallery = () => {
  const { user, token } = useAuth() || {};

  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState({
    title: { ...emptyLang },
    description: { ...emptyLang },
    status: "active",
    order: 0,
    tags: "",
  });
  const [imageFile, setImageFile] = useState(null);

  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`,
  }), [token]);

  const fetchGalleries = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/admin/gallery`, { headers });
      const data = await res.json();
      if (data?.success) {
        setGalleries(data.data || []);
      }
    } catch (err) {
      console.error("Gallery fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGalleries();
  }, []);

  const openCreate = () => {
    setEditId(null);
    setFormData({
      title: { ...emptyLang },
      description: { ...emptyLang },
      status: "active",
      order: 0,
      tags: "",
    });
    setImageFile(null);
    setPreview(null);
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setEditId(item._id);
    setFormData({
      title: item.title || { ...emptyLang },
      description: item.description || { ...emptyLang },
      status: item.status || "active",
      order: item.order || 0,
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : "",
    });
    setImageFile(null);
    setPreview(item.image ? `${API_URL}${item.image}` : null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this gallery item?")) return;
    try {
      await fetch(`${API_URL}/api/v1/admin/gallery/${id}`, {
        method: "DELETE",
        headers,
      });
      setGalleries((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleLangChange = (field, lang, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: { ...prev[field], [lang]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile && !editId) {
      alert("Please upload an image");
      return;
    }

    const payload = new FormData();
    payload.append("title", JSON.stringify(formData.title));
    payload.append("description", JSON.stringify(formData.description));
    payload.append("status", formData.status);
    payload.append("order", String(formData.order || 0));
    payload.append("tags", formData.tags || "");
    if (imageFile) payload.append("image", imageFile);

    try {
      setSaving(true);
      if (editId) {
        await fetch(`${API_URL}/api/v1/admin/gallery/${editId}`, {
          method: "PUT",
          headers,
          body: payload,
        });
      } else {
        await fetch(`${API_URL}/api/v1/admin/gallery`, {
          method: "POST",
          headers,
          body: payload,
        });
      }
      setIsModalOpen(false);
      fetchGalleries();
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
            Gallery
          </h1>
          <p className="text-gray-500 font-medium">Manage your gallery images.</p>
        </div>
        {hasPermission(user, 'gallery:create') && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-100"
          >
            <Plus size={18} strokeWidth={3} />
            Add Image
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm animate-pulse">
              <div className="h-48 bg-gray-100 rounded-2xl mb-4" />
              <div className="h-4 bg-gray-100 rounded mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
          ))
        ) : galleries.length > 0 ? (
          galleries.map((item) => (
            <div key={item._id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
              <div className="h-48 rounded-2xl bg-gray-100 mb-4 overflow-hidden">
                {item.image ? (
                  <img
                    src={`${API_URL}${item.image}`}
                    alt={item.title?.en || "Gallery"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <ImageIcon size={28} />
                  </div>
                )}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {item.title?.en || "Untitled"}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-2">
                {item.description?.en || ""}
              </p>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-50">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {item.status}
                </span>
                <div className="flex gap-2">
                  {hasPermission(user, 'gallery:update') && (
                    <button
                      onClick={() => openEdit(item)}
                      className="p-2 hover:bg-gray-50 rounded-xl text-blue-500 hover:text-blue-600 transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                  )}
                  {hasPermission(user, 'gallery:delete') && (
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-2 hover:bg-gray-50 rounded-xl text-red-500 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ImageIcon size={40} className="text-gray-200" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No gallery items yet</h2>
            <p className="text-gray-400 font-medium max-w-sm mx-auto">
              Upload your first gallery image to get started.
            </p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-8 shadow-2xl relative">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
                  {editId ? "Edit Gallery" : "New Gallery"}
                </h2>
                <p className="text-gray-500 font-medium text-sm">
                  {editId ? "Update gallery details" : "Upload a new gallery image"}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-50 rounded-full transition-colors"
              >
                <X size={22} className="text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {["en", "hi", "gu"].map((lang) => (
                  <div key={lang} className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Title ({lang})
                    </label>
                    <input
                      type="text"
                      value={formData.title[lang]}
                      onChange={(e) => handleLangChange("title", lang, e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0"
                      placeholder={`Title ${lang}`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {["en", "hi", "gu"].map((lang) => (
                  <div key={lang} className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                      Description ({lang})
                    </label>
                    <textarea
                      value={formData.description[lang]}
                      onChange={(e) => handleLangChange("description", lang, e.target.value)}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 min-h-[90px]"
                      placeholder={`Description ${lang}`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                    Order
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData((p) => ({ ...p, order: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData((p) => ({ ...p, tags: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0"
                    placeholder="health, yoga"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                  Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setImageFile(file || null);
                    if (file) setPreview(URL.createObjectURL(file));
                  }}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 transition-all"
                />
                {preview && (
                  <div className="mt-3 h-52 rounded-2xl overflow-hidden bg-gray-100">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-2"
              >
                {saving && <Loader2 size={18} className="animate-spin" />}
                {saving ? "Saving..." : editId ? "Update Gallery" : "Create Gallery"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGallery;
