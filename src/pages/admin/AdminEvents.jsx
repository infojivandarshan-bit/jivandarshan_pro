import React, { useState, useEffect, useCallback } from 'react';
import { School, Plus, Calendar, X, ImageIcon, Loader, MapPin, Clock, Edit2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
const API_URL = import.meta.env.VITE_API_URL;

const LANGUAGES = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिन्दी', short: 'HI' },
    { code: 'gu', label: 'ગુજરાતી', short: 'GU' }
];

const AdminEvents = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [editId, setEditId] = useState(null);
    const [activeLang, setActiveLang] = useState('en');
    const [allowPastDates, setAllowPastDates] = useState(false);
    const { token, user } = useAuth();
    console.log('Auth Token:', token);

    // Form State
    const [formData, setFormData] = useState({
        name: { en: '', hi: '', gu: '' },
        description: { en: '', hi: '', gu: '' },
        startDate: '',
        endDate: '',
        priceType: 'paid',
        price: '',
        totalSeats: '',
        isOnline: false,
        address: { en: '', hi: '', gu: '' },
        // googleMapLink: '',
        meetingLink: '',
        instructors: [{ name: '', designation: '' }] // Simple instructor handling for now
    });
    const [thumbnail, setThumbnail] = useState(null);
    const [eventImages, setEventImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);

    // Existing images state for edit
    const [existingThumbnail, setExistingThumbnail] = useState(null);
    const [removeThumbnail, setRemoveThumbnail] = useState(false);
    const [existingImages, setExistingImages] = useState([]);

    // Validation state
    const [errors, setErrors] = useState({});

    // Minimum datetime for future dates
    const minDateTime = new Date().toISOString().slice(0, 16);

    const fetchEvents = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/api/v1/admin/events`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setEvents(res.data);
        } catch (error) {
            console.error('Error fetching events:', error);
        }
    }, [token]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const formatTimeRange = (startDate, endDate) => {
        if (!startDate || !endDate) return 'TBD';
        const start = new Date(startDate);
        const end = new Date(endDate);
        const formatTime = (date) => {
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        };
        return `${formatTime(start)} - ${formatTime(end)}`;
    };

    const displayText = (value) => {
        if (!value) return '';
        if (typeof value === 'string') return value;
        return value.en || value.hi || value.gu || '';
    };

    const resetForm = () => {
        setFormData({
            name: { en: '', hi: '', gu: '' },
            description: { en: '', hi: '', gu: '' },
            startDate: '',
            endDate: '',
            priceType: 'paid',
            price: '',
            totalSeats: '',
            isOnline: false,
            address: { en: '', hi: '', gu: '' },
            meetingLink: '',
            instructors: [{ name: '', designation: '' }]
        });
        setActiveLang('en');
        setAllowPastDates(false);
        setThumbnail(null);
        setEventImages([]);
        setImagePreviews([]);
        setExistingThumbnail(null);
        setRemoveThumbnail(false);
        setExistingImages([]);
        setEditId(null);
        setErrors({});
    };

    const handleEdit = (event) => {
        setEditId(event._id);
        setActiveLang('en');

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

        // Format dates for datetime-local input (YYYY-MM-DDThh:mm)
        const formatDateForInput = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toISOString().slice(0, 16);
        };

        setFormData({
            name: normalizeLangField(event.name),
            description: normalizeLangField(event.description),
            startDate: formatDateForInput(event.startDate),
            endDate: formatDateForInput(event.endDate),
            priceType: event.priceType || 'paid',
            price: event.price,
            totalSeats: event.totalSeats,
            isOnline: event.isOnline,
            address: normalizeLangField(event.address),
            meetingLink: event.meetingLink || '',
            instructors: event.instructors && event.instructors.length > 0
                ? event.instructors
                : [{ name: '', designation: '' }]
        });

        const now = new Date();
        const start = event.startDate ? new Date(event.startDate) : null;
        const end = event.endDate ? new Date(event.endDate) : null;
        setAllowPastDates(Boolean((start && start < now) || (end && end < now)));

        // Set existing images
        setExistingThumbnail(event.thumbnail ? `${API_URL}${event.thumbnail.replace(/\\/g, '/')}` : null);
        setRemoveThumbnail(false);
        setExistingImages(event.images ? event.images.map(img => `${API_URL}${img.replace(/\\/g, '/')}`) : []);

        setIsModalOpen(true);
    };

    const handleRemoveThumbnail = () => {
        setRemoveThumbnail(true);
        setExistingThumbnail(null);
    };

    const handleRemoveImage = (index) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        const newErrors = {};

        // Required fields validation
        const nameMissing = !formData.name?.en?.trim() || !formData.name?.hi?.trim() || !formData.name?.gu?.trim();
        const descMissing = !formData.description?.en?.trim() || !formData.description?.hi?.trim() || !formData.description?.gu?.trim();
        if (nameMissing) newErrors.name = 'Event name is required in English, Hindi, and Gujarati';
        if (descMissing) newErrors.description = 'Description is required in English, Hindi, and Gujarati';
        if (!formData.startDate) newErrors.startDate = 'Start date is required';
        if (!formData.endDate) newErrors.endDate = 'End date is required';
        if (!allowPastDates) {
            if (formData.startDate && new Date(formData.startDate) < new Date(minDateTime)) {
                newErrors.startDate = 'Start date cannot be in the past';
            }
            if (formData.endDate && new Date(formData.endDate) < new Date(minDateTime)) {
                newErrors.endDate = 'End date cannot be in the past';
            }
        }
        if (new Date(formData.endDate) <= new Date(formData.startDate)) {
            newErrors.endDate = 'End date must be after start date';
        }
        if (formData.priceType === 'paid') {
            if (formData.price === '' || formData.price === null || formData.price === undefined || Number(formData.price) <= 0) {
                newErrors.price = 'Valid price is required';
            }
        }
        if (!formData.totalSeats || formData.totalSeats <= 0) newErrors.totalSeats = 'Valid number of seats is required';
        if (!formData.isOnline) {
            const addrMissing = !formData.address?.en?.trim() || !formData.address?.hi?.trim() || !formData.address?.gu?.trim();
            if (addrMissing) newErrors.address = 'Address is required in English, Hindi, and Gujarati for offline events';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleLocalizedChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: {
                ...(prev[field] || { en: '', hi: '', gu: '' }),
                [activeLang]: value
            }
        }));

        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleFileChange = (e) => {
        if (e.target.name === 'thumbnail') {
            setThumbnail(e.target.files[0]);
            if (removeThumbnail) setRemoveThumbnail(false); // If replacing, cancel removal
        } else if (e.target.name === 'images') {
            const files = Array.from(e.target.files);
            setEventImages(files);
            // Generate previews
            const previews = files.map(file => URL.createObjectURL(file));
            setImagePreviews(previews);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            return;
        }
        setLoading(true);

        try {
            const data = new FormData();

            ['en', 'hi', 'gu'].forEach((lang) => {
                data.append(`name[${lang}]`, formData.name?.[lang] || '');
                data.append(`description[${lang}]`, formData.description?.[lang] || '');
                data.append(`address[${lang}]`, formData.address?.[lang] || '');
            });

            data.append('startDate', formData.startDate);
            data.append('endDate', formData.endDate);
            data.append('priceType', formData.priceType || 'paid');
            const normalizedPrice = (formData.priceType === 'paid')
                ? (formData.price === '' || formData.price === null || formData.price === undefined ? 0 : formData.price)
                : 0;
            data.append('price', String(normalizedPrice));
            data.append('totalSeats', formData.totalSeats);
            data.append('isOnline', String(!!formData.isOnline));
            data.append('meetingLink', formData.meetingLink || '');

            // Handle instructors (dummy for now)
            data.append('instructors[0][name]', 'TBD');
            data.append('instructors[0][designation]', 'TBD');

            // Handle thumbnail
            if (thumbnail) {
                data.append('thumbnail', thumbnail);
            }

            // Handle new images
            eventImages.forEach(image => {
                data.append("images", image);
            });

            // Edit-specific: removal and keep
            if (editId) {
                if (removeThumbnail) {
                    data.append('removeThumbnail', 'true');
                }
                existingImages.forEach(imgUrl => {
                    const path = imgUrl.replace(`${API_URL}`, '');
                    data.append('keepImages', path);
                });
            }

            if (editId) {
                await axios.put(`${API_URL}/api/v1/admin/events/${editId}`, data, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    },
                });
            } else {
                await axios.post(`${API_URL}/api/v1/admin/events`, data, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    },
                });
            }

            setIsModalOpen(false);
            resetForm();
            fetchEvents();
        } catch (error) {
            console.error(`Error ${editId ? 'updating' : 'creating'} event:`, error.response?.data?.message || error.message);
            alert(error.response?.data?.message || `Failed to ${editId ? 'update' : 'create'} event`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Events</h1>
                    <p className="text-gray-500 font-medium">Schedule and manage workshops and seminars.</p>
                </div>
                {hasPermission(user, 'events:create') && (
                    <button
                        onClick={() => {
                            resetForm();
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
                    >
                        <Plus size={18} strokeWidth={3} />
                        Schedule Event
                    </button>
                )}
            </div>

            {/* Events List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.length > 0 ? (
                    events.map(event => (
                        <div key={event._id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                            <div className="h-48 rounded-2xl bg-gray-100 mb-6 overflow-hidden relative">
                                {event.thumbnail ? (
                                    <img
                                        src={`${API_URL}${event.thumbnail}`}
                                        alt={displayText(event.name)}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <ImageIcon size={32} />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    {event.status}
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight">{displayText(event.name)}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4 font-medium">
                                <span className="flex items-center gap-1.5">
                                    <MapPin size={14} />
                                    {event.isOnline ? 'Online' : 'Offline'}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock size={14} />
                                    {formatTimeRange(event.startDate, event.endDate)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                <span className="text-lg font-black text-gray-900">₹{event.price}</span>
                                <div className="flex gap-2">
                                    {hasPermission(user, 'events:view') && (
                                        <button
                                            onClick={() => {
                                                setSelectedEvent(event);
                                                setIsViewModalOpen(true);
                                            }}
                                            className="p-2 hover:bg-blue-50 rounded-xl text-gray-400 hover:text-blue-600 transition-colors"
                                            title="View Event Details"
                                        >
                                            <Calendar size={18} />
                                        </button>
                                    )}
                                    {hasPermission(user, 'events:update') && (
                                        <button
                                            onClick={() => handleEdit(event)}
                                            className="p-2 hover:bg-gray-50 rounded-xl text-blue-500 hover:text-blue-600 transition-colors"
                                            title="Edit Event"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                    {/* <button
                                        onClick={() => handleDelete(event._id)}
                                        className="p-2 hover:bg-gray-50 rounded-xl text-red-400 hover:text-red-500 transition-colors"
                                        title="Delete Event"
                                    >
                                        <Trash2 size={18} />
                                    </button> */}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full bg-white p-20 rounded-[3rem] border border-gray-100 shadow-sm text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <Calendar size={40} className="text-gray-200" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Upcoming Events Registry</h2>
                        <p className="text-gray-400 font-medium max-w-sm mx-auto mb-8">
                            You haven't scheduled any events yet. New workshops will appear here once created.
                        </p>
                    </div>
                )}
            </div>

            {/* View Event Modal */}
            {isViewModalOpen && selectedEvent && (
                <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Event Details</h2>
                                <p className="text-gray-500 font-medium text-sm">Complete event information</p>
                            </div>
                            <button
                                onClick={() => {
                                    setIsViewModalOpen(false);
                                    setSelectedEvent(null);
                                }}
                                className="p-2 hover:bg-gray-50 rounded-full transition-colors"
                            >
                                <X size={24} className="text-gray-400" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Thumbnail */}
                            {selectedEvent.thumbnail && (
                                <div className="h-64 rounded-2xl bg-gray-100 overflow-hidden">
                                    <img
                                        src={`${API_URL}${selectedEvent.thumbnail.replace(/\\/g, '/')}`}
                                        alt={displayText(selectedEvent.name)}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Event Name */}
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Event Name</label>
                                <p className="text-lg font-bold text-gray-900">{displayText(selectedEvent.name)}</p>
                            </div>

                            {/* Status and Type */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Status</label>
                                    <span className="inline-block bg-blue-100 text-blue-800 text-sm font-bold px-4 py-2 rounded-full">
                                        {selectedEvent.status}
                                    </span>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Type</label>
                                    <span className="inline-block bg-purple-100 text-purple-800 text-sm font-bold px-4 py-2 rounded-full">
                                        {selectedEvent.isOnline ? 'Online' : 'In-Person'}
                                    </span>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Description</label>
                                <p className="text-gray-700 font-medium leading-relaxed bg-gray-50 p-4 rounded-2xl">{displayText(selectedEvent.description)}</p>
                            </div>

                            {/* Date and Time */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Start Date</label>
                                    <p className="text-gray-900 font-bold">{new Date(selectedEvent.startDate).toLocaleString()}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">End Date</label>
                                    <p className="text-gray-900 font-bold">{new Date(selectedEvent.endDate).toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Timing and Seats */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Timing</label>
                                    <p className="text-gray-900 font-bold">{formatTimeRange(selectedEvent.startDate, selectedEvent.endDate)}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Total Seats</label>
                                    <p className="text-gray-900 font-bold">{selectedEvent.totalSeats}</p>
                                </div>
                            </div>

                            {/* Price */}
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Price</label>
                                <p className="text-2xl font-black text-gray-900">₹{selectedEvent.price}</p>
                            </div>

                            {/* Location/Link */}
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">
                                    {selectedEvent.isOnline ? 'Meeting Link' : 'Venue Address'}
                                </label>
                                {selectedEvent.isOnline ? (
                                    <a
                                        href={selectedEvent.meetingLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 font-bold hover:underline break-all"
                                    >
                                        {selectedEvent.meetingLink}
                                    </a>
                                ) : (
                                    <p className="text-gray-900 font-bold bg-gray-50 p-4 rounded-2xl">{displayText(selectedEvent.address)}</p>
                                )}
                            </div>

                            {/* Gallery Images */}
                            {selectedEvent.images && selectedEvent.images.length > 0 && (
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 mb-4 block">Gallery Images</label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {selectedEvent.images.map((img, idx) => (
                                            <img
                                                key={idx}
                                                src={`${API_URL}${img.replace(/\\/g, '/')}`}
                                                alt={`Gallery ${idx + 1}`}
                                                className="w-full h-32 object-cover rounded-xl border border-gray-200"
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => {
                                setIsViewModalOpen(false);
                                setSelectedEvent(null);
                            }}
                            className="w-full mt-8 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Create Event Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{editId ? 'Edit Event' : 'New Event'}</h2>
                                <p className="text-gray-500 font-medium text-sm">{editId ? 'Update event details' : 'Create a new workshop or seminar'}</p>
                            </div>
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    resetForm();
                                }}
                                className="p-2 hover:bg-gray-50 rounded-full transition-colors"
                            >
                                <X size={24} className="text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2 col-span-2">
                                    <div className="flex items-center justify-between gap-3">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                            Event Name <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                                            {LANGUAGES.map(l => (
                                                <button
                                                    key={l.code}
                                                    type="button"
                                                    onClick={() => setActiveLang(l.code)}
                                                    className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider transition-colors ${activeLang === l.code ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-white'}`}
                                                >
                                                    {l.short}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.name?.[activeLang] || ''}
                                        onChange={(e) => handleLocalizedChange('name', e.target.value)}
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 ${errors.name ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                        placeholder="e.g. Holistic Health Workshop"
                                        required
                                    />
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>

                                <div className="space-y-2 col-span-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        Description <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={formData.description?.[activeLang] || ''}
                                        onChange={(e) => handleLocalizedChange('description', e.target.value)}
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 min-h-[100px] ${errors.description ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                        placeholder="Event details..."
                                        required
                                    />
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        Start Date & Time <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="startDate"
                                        value={formData.startDate}
                                        min={allowPastDates ? undefined : minDateTime}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 text-gray-600 ${errors.startDate ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                        required
                                    />
                                    {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        End Date & Time <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="endDate"
                                        value={formData.endDate}
                                        min={formData.startDate || (allowPastDates ? undefined : minDateTime)}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 text-gray-600 ${errors.endDate ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                        required
                                    />
                                    {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>}
                                </div>

                                <div className="col-span-2 flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={allowPastDates}
                                            onChange={(e) => setAllowPastDates(e.target.checked)}
                                            className="w-5 h-5 rounded-md border-gray-300 text-gray-900 focus:ring-gray-900"
                                        />
                                        <span className="font-bold text-gray-700">Allow past dates</span>
                                    </label>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        Total Seats <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="totalSeats"
                                        value={formData.totalSeats}
                                        onChange={handleInputChange}
                                        min="1"
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 ${errors.totalSeats ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                        required
                                    />
                                    {errors.totalSeats && <p className="text-red-500 text-xs mt-1">{errors.totalSeats}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                        Price (₹) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="0.01"
                                        disabled={formData.priceType !== 'paid'}
                                        className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 ${errors.price ? 'border-2 border-red-300 ring-2 ring-red-200' : ''} ${formData.priceType !== 'paid' ? 'opacity-60 cursor-not-allowed' : ''}`}
                                        placeholder={formData.priceType === 'free' ? 'Free' : '0'}
                                        required={formData.priceType === 'paid'}
                                    />
                                    {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
                                </div>

                                <div className="col-span-2 flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.priceType === 'free'}
                                            onChange={(e) => setFormData(prev => ({
                                                ...prev,
                                                priceType: e.target.checked ? 'free' : 'paid',
                                                price: e.target.checked ? '' : prev.price
                                            }))}
                                            className="w-5 h-5 rounded-md border-gray-300 text-gray-900 focus:ring-gray-900"
                                        />
                                        <span className="font-bold text-gray-700">Free event (no price)</span>
                                    </label>
                                </div>

                                <div className="col-span-2 flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="isOnline"
                                            checked={formData.isOnline}
                                            onChange={handleInputChange}
                                            className="w-5 h-5 rounded-md border-gray-300 text-gray-900 focus:ring-gray-900"
                                        />
                                        <span className="font-bold text-gray-700">Online Event</span>
                                    </label>
                                </div>

                                {formData.isOnline ? (
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                            Meeting Link (Optional)
                                        </label>
                                        <input
                                            type="url"
                                            name="meetingLink"
                                            value={formData.meetingLink}
                                            onChange={handleInputChange}
                                            className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 ${errors.meetingLink ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                            placeholder="e.g. https://zoom.us/j/123456789"
                                        />
                                        {errors.meetingLink && <p className="text-red-500 text-xs mt-1">{errors.meetingLink}</p>}
                                    </div>
                                ) : (
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">
                                            Venue Address <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.address?.[activeLang] || ''}
                                            onChange={(e) => handleLocalizedChange('address', e.target.value)}
                                            className={`w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 placeholder:text-gray-300 ${errors.address ? 'border-2 border-red-300 ring-2 ring-red-200' : ''}`}
                                            placeholder="Full venue address..."
                                            required={!formData.isOnline}
                                        />
                                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                                    </div>
                                )}

                                {/* Image Uploads */}
                                <div className="space-y-2 col-span-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Event Thumbnail (Optional)</label>
                                    {editId && existingThumbnail && !removeThumbnail && (
                                        <div className="relative mb-2">
                                            <img
                                                src={existingThumbnail}
                                                alt="Current thumbnail"
                                                className="w-full h-48 object-cover rounded-2xl"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleRemoveThumbnail}
                                                className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    )}
                                    {removeThumbnail && <p className="text-red-500 text-sm mb-2">Thumbnail will be removed</p>}
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            name="thumbnail"
                                            onChange={handleFileChange}
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 transition-all"
                                            accept="image/*"
                                        />
                                    </div>
                                    {thumbnail && (
                                        <div className="mt-2">
                                            <img
                                                src={URL.createObjectURL(thumbnail)}
                                                alt="New thumbnail preview"
                                                className="w-full h-48 object-cover rounded-2xl"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2 col-span-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Gallery Images (Optional)</label>
                                    {editId && existingImages.length > 0 && (
                                        <div className="grid grid-cols-3 gap-2 mb-4">
                                            {existingImages.map((img, idx) => (
                                                <div key={idx} className="relative">
                                                    <img
                                                        src={img}
                                                        alt={`Current gallery image ${idx + 1}`}
                                                        className="w-full h-20 object-cover rounded-xl border border-gray-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(idx)}
                                                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            name="images"
                                            onChange={handleFileChange}
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl font-medium focus:ring-0 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 transition-all"
                                            accept="image/*"
                                            multiple
                                        />
                                    </div>
                                    {imagePreviews.length > 0 && (
                                        <div className="grid grid-cols-3 gap-2 mt-2">
                                            {imagePreviews.map((src, idx) => (
                                                <img
                                                    key={idx}
                                                    src={src}
                                                    alt={`New preview ${idx + 1}`}
                                                    className="w-full h-20 object-cover rounded-xl border border-gray-200"
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                            >
                                {loading && <Loader size={18} className="animate-spin" />}
                                {loading ? (editId ? 'Updating Event...' : 'Creating Event...') : (editId ? 'Update Event' : 'Create Event')}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEvents;
