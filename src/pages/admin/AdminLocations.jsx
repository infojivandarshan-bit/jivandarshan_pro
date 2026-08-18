import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import {
  Search,
  RefreshCcw,
  Plus,
  MapPin,
  Clock3,
  Phone,
  Mail,
  Link as LinkIcon,
  Settings2,
  ToggleLeft,
  ToggleRight,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const emptyLocalizedText = { en: "", hi: "", gu: "" };

const initialFormState = {
  city: "",
  centerName: "",
  address: { ...emptyLocalizedText },
  phone: "",
  email: "",
  timings: "",
  mapUrl: "",
  image: "",
};

const getLocalizedText = (value, lang = "en") => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[lang] || value.en || value.hi || value.gu || "";
};

const AdminLocations = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/locations");
      setLocations(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch locations:", error);
      alert("Failed to load locations");
    } finally {
      setLoading(false);
    }
  };

  const filteredLocations = useMemo(() => {
    const term = globalFilter.trim().toLowerCase();
    if (!term) return locations;

    return locations.filter((location) =>
      [
        location.city,
        location.centerName,
        getLocalizedText(location.address, "en"),
        getLocalizedText(location.address, "hi"),
        getLocalizedText(location.address, "gu"),
        location.phone,
        location.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [locations, globalFilter]);

  const handleOpenModal = (mode, location = null) => {
    setModalMode(mode);
    setSelectedLocation(location);

    if (location) {
      setFormData({
        city: location.city || "",
        centerName: location.centerName || "",
        address:
          typeof location.address === "string"
            ? { en: location.address, hi: location.address, gu: location.address }
            : {
                en: location.address?.en || "",
                hi: location.address?.hi || "",
                gu: location.address?.gu || "",
              },
        phone: location.phone || "",
        email: location.email || "",
        timings: location.timings || "",
        mapUrl: location.mapUrl || "",
        image: location.image || "",
      });
    } else {
      setFormData(initialFormState);
    }

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (modalMode === "create") {
        await api.post("/admin/locations", formData);
      } else {
        await api.patch(`/admin/locations/${selectedLocation._id}`, formData);
      }

      setShowModal(false);
      fetchLocations();
    } catch (error) {
      console.error("Failed to save location:", error);
      alert(error.response?.data?.message || "Failed to save location");
    }
  };

  const toggleLocationStatus = async (location) => {
    const isActive = location.status === "active";
    const confirmMessage = isActive
      ? "Are you sure you want to deactivate this location?"
      : "Are you sure you want to restore this location?";

    if (!window.confirm(confirmMessage)) return;

    try {
      if (isActive) {
        await api.delete(`/admin/locations/${location._id}`);
      } else {
        await api.patch(`/admin/locations/${location._id}/restore`);
      }

      fetchLocations();
    } catch (error) {
      console.error("Failed to update location status:", error);
      alert("Failed to update location status");
    }
  };

  const updateAddress = (lang, value) => {
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [lang]: value,
      },
    }));
  };

  return (
    <div className="space-y-8 py-4 max-w-[1600px] mx-auto text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
            Locations
          </h1>
          <p className="text-gray-500 font-medium">
            Manage city-wise centers and store addresses in English, Hindi, and Gujarati.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchLocations}
            className="p-4 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
          >
            <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => handleOpenModal("create")}
            className="flex items-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200"
          >
            <Plus size={18} strokeWidth={3} /> Add Location
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl overflow-hidden shadow-gray-100/50">
        <div className="p-8 border-b border-gray-50 bg-gray-50/30">
          <div className="relative group max-w-2xl mx-auto">
            <Search
              className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-all"
              size={20}
            />
            <input
              type="text"
              placeholder="Search by city, center, address, phone..."
              className="w-full pl-16 pr-8 py-5 bg-white border border-gray-100 shadow-sm focus:border-green-400 focus:ring-4 focus:ring-green-50 rounded-[2rem] outline-none text-base font-bold transition-all placeholder:text-gray-300 text-gray-900"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-white border-b border-gray-50">
                <th className="px-8 py-6 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Center
                </th>
                <th className="px-8 py-6 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Address
                </th>
                <th className="px-8 py-6 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Contact
                </th>
                <th className="px-8 py-6 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Status
                </th>
                <th className="px-8 py-6 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filteredLocations.length > 0 ? (
                filteredLocations.map((location) => {
                  const isActive = location.status === "active";
                  return (
                    <tr key={location._id} className="group hover:bg-gray-50/50 transition-all">
                      <td className="px-8 py-6 align-top">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-11 h-11 rounded-2xl bg-green-50 text-green-700 flex items-center justify-center">
                            <MapPin size={18} />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{location.centerName}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{location.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 align-top max-w-lg">
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><span className="font-semibold text-gray-900">EN:</span> {getLocalizedText(location.address, "en")}</p>
                          <p><span className="font-semibold text-gray-900">HI:</span> {getLocalizedText(location.address, "hi")}</p>
                          <p><span className="font-semibold text-gray-900">GU:</span> {getLocalizedText(location.address, "gu")}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6 align-top">
                        <div className="text-sm text-gray-600 space-y-2 min-w-[220px]">
                          {location.phone && (
                            <div className="flex items-center gap-2">
                              <Phone size={14} />
                              <span>{location.phone}</span>
                            </div>
                          )}
                          {location.email && (
                            <div className="flex items-center gap-2">
                              <Mail size={14} />
                              <span>{location.email}</span>
                            </div>
                          )}
                          {location.timings && (
                            <div className="flex items-center gap-2">
                              <Clock3 size={14} />
                              <span>{location.timings}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6 align-top">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                            isActive
                              ? "bg-green-50 text-green-700 border border-green-100"
                              : "bg-gray-100 text-gray-500 border border-gray-200"
                          }`}
                        >
                          {isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                          {location.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 align-top">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleOpenModal("edit", location)}
                            className="p-2 rounded-xl text-blue-600 hover:bg-blue-50 transition-all"
                            title="Edit"
                          >
                            <Settings2 size={16} />
                          </button>
                          <button
                            onClick={() => toggleLocationStatus(location)}
                            className={`p-2 rounded-xl transition-all ${
                              isActive ? "text-red-600 hover:bg-red-50" : "text-green-700 hover:bg-green-50"
                            }`}
                            title={isActive ? "Deactivate" : "Restore"}
                          >
                            {isActive ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="px-8 py-24 text-center text-gray-400 font-bold">
                    No locations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <MapPin size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase">
                      {modalMode === "create" ? "New Location" : "Edit Location"}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Add one address in all three languages.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-3 bg-white border border-gray-100 text-gray-400 rounded-xl hover:text-gray-900 transition-all"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <Field
                    label="City"
                    value={formData.city}
                    onChange={(value) => setFormData((prev) => ({ ...prev, city: value }))}
                    placeholder="e.g. Ahmedabad"
                    required
                  />
                  <Field
                    label="Center Name"
                    value={formData.centerName}
                    onChange={(value) => setFormData((prev) => ({ ...prev, centerName: value }))}
                    placeholder="e.g. Satellite Road Center"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <TextAreaField
                    label="Address (English)"
                    value={formData.address.en}
                    onChange={(value) => updateAddress("en", value)}
                    placeholder="Enter English address"
                    required
                  />
                  <TextAreaField
                    label="Address (Hindi)"
                    value={formData.address.hi}
                    onChange={(value) => updateAddress("hi", value)}
                    placeholder="Enter Hindi address"
                    required
                  />
                  <TextAreaField
                    label="Address (Gujarati)"
                    value={formData.address.gu}
                    onChange={(value) => updateAddress("gu", value)}
                    placeholder="Enter Gujarati address"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Field
                    label="Phone"
                    value={formData.phone}
                    onChange={(value) => setFormData((prev) => ({ ...prev, phone: value }))}
                    placeholder="+91 9876543210"
                    icon={Phone}
                  />
                  <Field
                    label="Email"
                    value={formData.email}
                    onChange={(value) => setFormData((prev) => ({ ...prev, email: value }))}
                    placeholder="center@example.com"
                    icon={Mail}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Field
                    label="Timings"
                    value={formData.timings}
                    onChange={(value) => setFormData((prev) => ({ ...prev, timings: value }))}
                    placeholder="10:30 AM to 8:30 PM"
                    icon={Clock3}
                  />
                  <Field
                    label="Map URL"
                    value={formData.mapUrl}
                    onChange={(value) => setFormData((prev) => ({ ...prev, mapUrl: value }))}
                    placeholder="https://maps.google.com/..."
                    icon={LinkIcon}
                  />
                </div>

                <Field
                  label="Image URL"
                  value={formData.image}
                  onChange={(value) => setFormData((prev) => ({ ...prev, image: value }))}
                  placeholder="https://example.com/location.jpg"
                />

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:translate-y-[-2px] transition-all"
                  >
                    {modalMode === "create" ? "Create Location" : "Save Changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Field = ({ label, value, onChange, placeholder, required = false, icon: Icon }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <Icon
          size={16}
          className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
        />
      )}
      <input
        type="text"
        required={required}
        className={`w-full py-4 bg-gray-50 rounded-2xl outline-none font-bold text-sm ${
          Icon ? "pl-12 pr-6" : "px-6"
        }`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  </div>
);

const TextAreaField = ({ label, value, onChange, placeholder, required = false }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
      {label}
    </label>
    <textarea
      rows="5"
      required={required}
      className="w-full px-4 py-4 bg-gray-50 rounded-2xl outline-none font-medium text-sm resize-none"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);

export default AdminLocations;
