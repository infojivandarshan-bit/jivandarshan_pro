import React, { useEffect, useMemo, useState } from "react";
import { Mail, Phone, MapPin, Clock, Navigation } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";
import api from "../../services/api";

const API_URL = import.meta.env.VITE_API_URL;
const centerCopy = {
  title: "Find Our Centers",
  subtitle:
    "Choose a city to view all available centers and select the exact location you want to contact.",
  loading: "Loading centers...",
  empty: "No centers are available for this city yet.",
  selectCityHelp: "Select a city to view all available centers.",
  selectLocationHelp: "Select a location to view its address here.",
  choose: "Choose Center",
  selected: "Selected",
  getDirection: "Get Direction",
  locationRequired:
    "Please select a city and center before sending your message.",
  locationLoadError:
    "We could not load centers right now. Please try again shortly.",
  selectedCenterNotice:
    "Your message will be sent for this selected center.",
  city: "City",
  location: "Center Location",
  selectCity: "Select city",
  selectLocation: "Select center",
};

const getLocalizedAddress = (value, language) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[language] || value.en || value.hi || value.gu || "";
};

const Contact = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    locationId: "",
    message: "",
  });
  const [locations, setLocations] = useState([]);
  const [cities, setCities] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    const fetchLocations = async () => {
      setLocationsLoading(true);

      try {
        const response = await api.get("/site/locations");
        setLocations(response.data.data || []);
        setCities(response.data.cities || []);
      } catch (error) {
        setStatus({
          type: "error",
          message: centerCopy.locationLoadError,
        });
      } finally {
        setLocationsLoading(false);
      }
    };

    fetchLocations();
  }, []);

  const cityLocations = useMemo(() => {
    return locations.filter((location) => location.city === formData.city);
  }, [locations, formData.city]);

  const selectedLocation = useMemo(() => {
    return (
      locations.find((location) => location._id === formData.locationId) || null
    );
  }, [locations, formData.locationId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCityChange = (e) => {
    const city = e.target.value;

    setFormData((prev) => ({
      ...prev,
      city,
      locationId: "",
    }));
  };

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const validatePhone = (phone) => {
    return String(phone).match(/^[6-9]\d{9}$/);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail(formData.email)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address",
      });
      return;
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      setStatus({
        type: "error",
        message: "Please enter a valid 10-digit phone number",
      });
      return;
    }

    if (!formData.city || !formData.locationId) {
      setStatus({
        type: "error",
        message: centerCopy.locationRequired,
      });
      return;
    }

    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch(`${API_URL}/api/v1/site/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus({
          type: "success",
          message: t("contact.messages.success"),
        });
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          city: "",
          locationId: "",
          message: "",
        });
      } else {
        setStatus({
          type: "error",
          message: data.message || t("contact.messages.error"),
        });
      }
    } catch (error) {
      setStatus({
        type: "error",
        message: t("contact.messages.network_error"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative bg-linear-to-b from-white to-green-50 min-h-screen py-6 md:py-8 px-6">
      <Helmet>
        <title>
          Contact Jivan Darshan | New Diet System (NDS) Health & Wellness Support
        </title>
        <meta
          name="description"
          content="Contact Jivan Darshan for guidance on New Diet System (NDS), natural diet plans, detox programs, chronic disease management, holistic therapy, mental wellness and healthy lifestyle guidance. Our healing and wellness center in India supports your journey to natural health."
        />
        <meta
          name="keywords"
          content="Jivan Darshan contact, New Diet System NDS support, holistic health center India, diet and nutrition counseling, detox retreat India, healing center India"
        />
        <link rel="canonical" href="https://jivandarshan.life/contact" />
      </Helmet>

      <div className="absolute top-0 left-0 w-72 h-72 bg-green-200 rounded-full blur-3xl opacity-40 -z-10"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-300 rounded-full blur-3xl opacity-40 -z-10"></div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-start">
        <div className="space-y-6">
          <div className="relative flex justify-center items-center">
            <div className="absolute -z-10 w-[80%] h-[80%] bg-green-200 rounded-full blur-3xl opacity-60"></div>
            <img
              src="/Contact Us.png"
              alt="Contact Us"
              className="rounded-[2rem] shadow-2xl w-full md:h-[60vh] h-[36vh] object-cover border-4 border-white"
            />
          </div>

          <div className="bg-white/80 border border-green-100 shadow-xl rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="text-green-800" size={22} />
              <h3 className="text-2xl md:text-3xl font-bold text-green-900">
                {centerCopy.title}
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              {centerCopy.subtitle}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-green-900 mb-2 font-medium">
                  {centerCopy.city}
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleCityChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 bg-white focus:ring-2 focus:ring-green-500 outline-none transition"
                >
                  <option value="">{centerCopy.selectCity}</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-green-900 mb-2 font-medium">
                  {centerCopy.location}
                </label>
                <select
                  name="locationId"
                  value={formData.locationId}
                  onChange={handleChange}
                  disabled={!formData.city}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-700 bg-white focus:ring-2 focus:ring-green-500 outline-none transition disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <option value="">{centerCopy.selectLocation}</option>
                  {cityLocations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.centerName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {locationsLoading ? (
              <div className="rounded-2xl border border-dashed border-green-200 bg-green-50/60 px-4 py-6 text-center text-gray-500">
                {centerCopy.loading}
              </div>
            ) : formData.city ? (
              cityLocations.length > 0 ? (
                <div className="grid gap-4">
                  {cityLocations.map((location) => {
                    const isSelected = location._id === formData.locationId;

                    return (
                      <div
                        key={location._id}
                        className={`rounded-2xl border p-4 transition-all ${
                          isSelected
                            ? "border-green-500 bg-green-50 shadow-lg shadow-green-100/50"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="text-lg font-bold text-gray-900">
                              {location.centerName}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {getLocalizedAddress(location.address, language)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                locationId: location._id,
                              }))
                            }
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                              isSelected
                                ? "bg-green-900 text-white"
                                : "bg-white border border-gray-200 text-gray-700 hover:border-green-400"
                            }`}
                          >
                            {isSelected
                              ? centerCopy.selected
                              : centerCopy.choose}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                          {location.phone && (
                            <span className="flex items-center gap-2">
                              <Phone size={15} />
                              {location.phone}
                            </span>
                          )}
                          {location.timings && (
                            <span className="flex items-center gap-2">
                              <Clock size={15} />
                              {location.timings}
                            </span>
                          )}
                          {location.mapUrl && (
                            <a
                              href={location.mapUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-2 text-green-800 font-medium"
                            >
                              <Navigation size={15} />
                              {centerCopy.getDirection}
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-gray-500">
                  {centerCopy.empty}
                </div>
              )
            ) : (
              <div className="rounded-2xl border border-dashed border-green-200 bg-green-50/60 px-4 py-6 text-center text-gray-500">
                {centerCopy.selectCityHelp}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/70 border border-green-100 shadow-2xl rounded-3xl p-4 md:p-10 transition-transform hover:scale-[1.01]">
          <h2 className="text-4xl md:text-5xl font-bold text-green-900 mb-3">
            {t("contact.title")}
          </h2>
          <p className="text-gray-700 mb-3 leading-relaxed text-lg">
            {t("contact.subtitle")}
          </p>

          {selectedLocation && (
            <div className="mt-4 mb-6 rounded-2xl bg-green-50 border border-green-200 p-4">
              <p className="text-sm font-semibold text-green-900 mb-2">
                {centerCopy.selectedCenterNotice}
              </p>
              <p className="text-base font-bold text-gray-900">
                {selectedLocation.centerName}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {getLocalizedAddress(selectedLocation.address, language)}
              </p>
            </div>
          )}

          {status.message && (
            <div
              className={`mt-4 p-4 rounded-xl text-center font-medium ${
                status.type === "success"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 mt-3">
            <div className="m-1">
              <label className="block text-green-900 mb-2 font-medium">
                {t("contact.form.full_name")}
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder={t("contact.form.placeholder_name")}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="m-1">
                <label className="block text-green-900 mb-2 font-medium">
                  {t("contact.form.email")}
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("contact.form.placeholder_email")}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
                />
              </div>

              <div className="m-1">
                <label className="block text-green-900 mb-2 font-medium">
                  {t("contact.form.phone")}
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t("contact.form.placeholder_phone")}
                  className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="m-1">
                <label className="block text-green-900 mb-2 font-medium">
                  {centerCopy.city}
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleCityChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 bg-white focus:ring-2 focus:ring-green-500 outline-none transition"
                >
                  <option value="">{centerCopy.selectCity}</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="m-1">
                <label className="block text-green-900 mb-2 font-medium">
                  {centerCopy.location}
                </label>
                <select
                  name="locationId"
                  value={formData.locationId}
                  onChange={handleChange}
                  required
                  disabled={!formData.city}
                  className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 bg-white focus:ring-2 focus:ring-green-500 outline-none transition disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <option value="">{centerCopy.selectLocation}</option>
                  {cityLocations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.centerName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="m-1">
              <label className="block text-green-900 mb-2 font-medium">
                {t("contact.form.message")}
              </label>
              <textarea
                name="message"
                rows="4"
                value={formData.message}
                onChange={handleChange}
                placeholder={t("contact.form.placeholder_message")}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none resize-none transition"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`cursor-pointer w-full py-3 rounded-xl text-white font-semibold text-lg transition-all ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-900 hover:bg-green-700"
              }`}
            >
              {loading ? t("contact.form.sending") : t("contact.form.send")}
            </button>
          </form>

          <div className="mt-10 flex flex-col gap-4 text-gray-700">
            <div className="flex items-center gap-3">
              <Phone className="text-green-800" size={20} />
              <span className="font-medium">+91 98248 78118</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="text-green-800" size={20} />
              <span className="font-medium">hello@jivandarshan.life</span>
            </div>
            {selectedLocation ? (
              <div className="flex items-start gap-3">
                <MapPin className="text-green-800 shrink-0 mt-1" size={24} />
                <span className="font-medium">
                  {getLocalizedAddress(selectedLocation.address, language)}
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <MapPin className="text-green-800 shrink-0 mt-1" size={24} />
                <span className="font-medium">
                  {centerCopy.selectLocationHelp}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;


// import React, { useState } from "react";
// import { Mail, Phone, MapPin } from "lucide-react";
// import { useLanguage } from "../../context/LanguageContext";
// const API_URL = import.meta.env.VITE_API_URL;
// import { Helmet } from "react-helmet-async";


// const Contact = () => {
//   const { t } = useLanguage();
//   const [formData, setFormData] = useState({
//     fullName: "",
//     email: "",
//     phone: "",
//     message: "",
//   });

//   const [loading, setLoading] = useState(false);
//   const [status, setStatus] = useState({ type: "", message: "" }); // success or error

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const validateEmail = (email) => {
//     return String(email)
//       .toLowerCase()
//       .match(
//         /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
//       );
//   };

//   const validatePhone = (phone) => {
//     return String(phone).match(/^[6-9]\d{9}$/);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!validateEmail(formData.email)) {
//       setStatus({ type: "error", message: "Please enter a valid email address" });
//       return;
//     }

//     if (formData.phone && !validatePhone(formData.phone)) {
//       setStatus({ type: "error", message: "Please enter a valid 10-digit phone number" });
//       return;
//     }

//     setLoading(true);
//     setStatus({ type: "", message: "" });

//     try {
//       const response = await fetch(`${API_URL}/api/v1/site/contact`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(formData),
//       });

//       const data = await response.json();

//       if (response.ok && data.success) {
//         setStatus({ type: "success", message: t("contact.messages.success") });
//         setFormData({ fullName: "", email: "", phone: "", message: "" }); // Reset form
//       } else {
//         setStatus({
//           type: "error",
//           message: data.message || t("contact.messages.error"),
//         });
//       }
//     } catch (error) {
//       setStatus({
//         type: "error",
//         message: t("contact.messages.network_error"),
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <section className="bg-linear-to-b from-white to-green-50 min-h-screen py-6 md:py-8 px-6">
//       <Helmet>
//   <title>Contact Jivan Darshan | New Diet System (NDS) Health & Wellness Support</title>
//   <meta 
//     name="description" 
//     content="Contact Surat NDS Jivan Darshan for guidance on New Diet System (NDS), natural diet plans, detox programs, chronic disease management, holistic therapy, mental wellness and healthy lifestyle guidance. Our healing and wellness center in India supports your journey to natural health." 
//   />
//   <meta 
//     name="keywords" 
//     content="Jivan Darshan contact, New Diet System, Surat NDS, New Diet System NDS support, holistic health center India, diet and nutrition counseling, detox retreat India, healing center India" 
//   />
//   <link rel="canonical" href="https://jivandarshan.life/contact" />
// </Helmet>

//       {/* Decorative Background Blobs */}
//       <div className="absolute top-0 left-0 w-72 h-72 bg-green-200 rounded-full blur-3xl opacity-40 -z-10"></div>
//       <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-300 rounded-full blur-3xl opacity-40 -z-10"></div>

//       <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
//         {/* Left - Image Section */}
//         <div className="relative flex justify-center items-center order-1 md:order-1">
//           <div className="absolute -z-10 w-[80%] h-[80%] bg-green-200 rounded-full blur-3xl opacity-60"></div>
//           <img
//             src="/Contact Us.png"
//             alt="Contact Us"
//             className="rounded-[2rem] shadow-2xl w-full md:w-[100%] md:h-[90vh] h-[50vh] object-cover border-4 border-white"
//           />
//         </div>

//         {/* Right - Form Section */}
//         <div className="bg-white/70 border border-green-100 shadow-2xl rounded-3xl p-4 md:p-10 transition-transform hover:scale-[1.01] order-2 md:order-2">
//           <h2 className="text-4xl md:text-5xl font-bold text-green-900 mb-3">
//             {t("contact.title")}
//           </h2>
//           <p className="text-gray-700 mb-3 leading-relaxed text-lg">
//             {t("contact.subtitle")}
//           </p>

//           {/* Status Message */}
//           {status.message && (
//             <div
//               className={`mt-4 p-4 rounded-xl text-center font-medium ${status.type === "success"
//                 ? "bg-green-100 text-green-800"
//                 : "bg-red-100 text-red-800"
//                 }`}
//             >
//               {status.message}
//             </div>
//           )}

//           {/* Contact Form */}
//           <form onSubmit={handleSubmit} className="space-y-6 mt-3">
//             <div className="m-1">
//               <label className="block text-green-900 mb-2 font-medium">
//                 {t("contact.form.full_name")}
//               </label>
//               <input
//                 type="text"
//                 name="fullName"
//                 value={formData.fullName}
//                 onChange={handleChange}
//                 placeholder={t("contact.form.placeholder_name")}
//                 required
//                 className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
//               />
//             </div>

//             <div className="m-1">
//               <label className="block text-green-900 mb-2 font-medium">
//                 {t("contact.form.email")}
//               </label>
//               <input
//                 type="email"
//                 name="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 placeholder={t("contact.form.placeholder_email")}
//                 required
//                 className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
//               />
//             </div>

//             <div className="m-1">
//               <label className="block text-green-900 mb-2 font-medium">
//                 {t("contact.form.phone")}
//               </label>
//               <input
//                 type="tel"
//                 name="phone"
//                 value={formData.phone}
//                 onChange={handleChange}
//                 placeholder={t("contact.form.placeholder_phone")}
//                 className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none transition"
//               />
//             </div>

//             <div className="m-1">
//               <label className="block text-green-900 mb-2 font-medium">
//                 {t("contact.form.message")}
//               </label>
//               <textarea
//                 name="message"
//                 rows="4"
//                 value={formData.message}
//                 onChange={handleChange}
//                 placeholder={t("contact.form.placeholder_message")}
//                 required
//                 className="w-full rounded-xl border border-gray-300 px-4 py-2 text-gray-700 focus:ring-2 focus:ring-green-500 outline-none resize-none transition"
//               ></textarea>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className={`cursor-pointer w-full py-3 rounded-xl text-white font-semibold text-lg transition-all ${loading
//                 ? "bg-gray-400 cursor-not-allowed"
//                 : "bg-green-900 hover:bg-green-700"
//                 }`}
//             >
//               {loading ? t("contact.form.sending") : t("contact.form.send")}
//             </button>
//           </form>

//           {/* Contact Details */}
//           <div className="mt-10 flex flex-col gap-4 text-gray-700">
//             <div className="flex items-center gap-3">
//               <Phone className="text-green-800" size={20} />
//               <span className="font-medium">+91 98248 78118</span>
//             </div>
//             <div className="flex items-center gap-3">
//               <Mail className="text-green-800" size={20} />
//               <span className="font-medium">hello@jivandarshan.life</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <MapPin className="text-green-800 shrink-0 mt-1" size={24} />
//               <span className="font-medium">
//               {t("contact.address1") ||"1st floor, Ishwarkrupa soc, Bombay Market-Punagam Rd, Trikamnagar-2, Laxmi Kripa Society, Varachha, Surat, Gujarat 395010"}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Contact;
