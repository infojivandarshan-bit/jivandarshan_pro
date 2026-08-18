import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Calendar as CalendarIcon, Search, X, CalendarDays, Clock, IndianRupee,
    Loader, AlertCircle
} from 'lucide-react';
import { format, isAfter, isBefore, parseISO } from 'date-fns';
import { useCart } from '../../context/CartContext'; 
import { Helmet } from "react-helmet-async";
import { useLanguage } from "../../context/LanguageContext";

const Events = () => {
    const navigate = useNavigate();
    const { cart, addToCart, removeFromCart } = useCart(); 
     const { t , language} = useLanguage();

    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [showCalendar, setShowCalendar] = useState(false);
    const [eventsByDate, setEventsByDate] = useState({});
    

    const API_URL = import.meta.env.VITE_API_URL;
    const CURRENT_YEAR = 2026;

    useEffect(() => {
        fetchEvents();
    }, [language]);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/api/v1/site/event?lang=${language || 'en'}`);
            if (!res.ok) throw new Error('Failed to load events');

            const data = await res.json();
            const list = Array.isArray(data) ? data : data.events || data.data || [];

            const sorted = list.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
            setEvents(sorted);

            // Group by date for calendar
            const grouped = {};
            sorted.forEach(event => {
                if (!event.startDate) return;
                const dateKey = format(parseISO(event.startDate), 'yyyy-MM-dd');
                if (!grouped[dateKey]) grouped[dateKey] = [];
                grouped[dateKey].push({
                    name: event.name,
                    status: getEventStatus(event),
                    shortName: event.name.slice(0, 18) + (event.name.length > 18 ? '...' : '')
                });
            });
            setEventsByDate(grouped);

            setFilteredEvents(sorted);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getEventStatus = (event) => {
        const now = new Date();
        const start = new Date(event.startDate);
        const end = event.endDate ? new Date(event.endDate) : start;

        if (event.status?.toLowerCase() === 'closed') return 'closed';
        if (isAfter(start, now)) return 'upcoming';
        if (isAfter(end, now)) return 'ongoing';
        return 'past';
    };

    useEffect(() => {
        let result = [...events];

        if (activeFilter !== 'all') {
            result = result.filter(event => {
                const status = getEventStatus(event);
                if (activeFilter === 'upcoming') return status === 'upcoming';
                if (activeFilter === 'ongoing') return status === 'ongoing';
                if (activeFilter === 'past') return status === 'past' || status === 'closed';
                return true;
            });
        }

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter(e =>
                e.name?.toLowerCase().includes(term) ||
                e.description?.toLowerCase().includes(term)
            );
        }

        setFilteredEvents(result);
    }, [events, activeFilter, searchTerm]);

    const getDayStyle = (dateStr) => {
        const evs = eventsByDate[dateStr] || [];
        if (evs.length === 0) return 'text-gray-400';

        const hasUpcoming = evs.some(e => e.status === 'upcoming');
        const hasOngoing = evs.some(e => e.status === 'ongoing');

        if (hasUpcoming) return 'bg-green-100 text-green-800 font-semibold border border-green-400';
        if (hasOngoing) return 'bg-blue-100 text-blue-800 font-semibold border border-blue-400';
        return 'bg-gray-100 text-gray-700 border border-gray-300';
    };

    const isInCart = (eventId) => {
        return cart.some(item => item.id === eventId);
    };

    const toggleCart = (event) => {
        const inCart = isInCart(event._id);

        if (inCart) {
            removeFromCart(event._id);
        } else {
            const cartItem = {
                id: event._id,
                title: event.name,
                price: event.price || 0,
                image: event.thumbnail ? `${API_URL}${event.thumbnail}` : '/placeholder-event.jpg',
                quantity: 1,
                // Optional: add more fields if your cart needs them
                type: 'event',
                startDate: event.startDate
            };
            addToCart(cartItem);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <Loader className="w-12 h-12 text-green-700 animate-spin" />
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center text-center px-4">
            <div>
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <p className="text-xl font-semibold mb-2">Error loading events</p>
                <p className="text-gray-600 mb-6">{error}</p>
                <button onClick={fetchEvents} className="px-6 py-3 bg-green-700 text-white rounded-lg">
                    Retry
                </button>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen py-8 lg:py-16 px-4 sm:px-6 lg:px-8">
            <Helmet>
  <title>Upcoming Health Events - Jivan Darshan | New Diet System (NDS) Detox & Wellness Retreats</title>
  <meta 
    name="description" 
    content="Stay updated with Jivan Darshan’s upcoming health events, detox retreats in India, holistic healing seminars, stress management workshops and immunity booster programs based on the New Diet System (NDS)." 
  />
  <link rel="canonical" href={window.location.origin + "/events"} />
</Helmet>

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="text-center mb-6 md:mb-8 lg:mb-10">
                    <h1 className="text-3xl md:text-5xl font-bold text-green-900 mb-3">
                        {t("events.title") || "Expert-Led Satvic Events"}
                    </h1>
                    <p className="text-gray-600 text-base lg:text-lg max-w-3xl mx-auto">
                        {t("events.subtitle") || "Join transformative sessions to master balanced, healthy living."}
                    </p>
                </div>

                {/* Search + Filters + Calendar Button */}
                <div className="flex flex-col md:flex-row gap-3 lg:gap-6 mb-12 sticky top-0 z-10 bg-gray-50 pb-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder={t("events.search_placeholder") || "Search by title..."}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-100 shadow-sm focus:ring-2 focus:ring-green-900/10 focus:outline-none bg-white"
                        />
                    </div>

                    <div className="flex gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
                        {[
                            { key: 'all', label: t("events.filters.all") || 'All' },
                            { key: 'upcoming', label: t("events.filters.upcoming") || 'Upcoming' },
                            { key: 'ongoing', label: t("events.filters.ongoing") || 'Ongoing' },
                            { key: 'past', label: t("events.filters.past") || 'Past' },
                        ].map(({ key, label }) => (
                            <button
                                key={key}
                                onClick={() => setActiveFilter(key)}
                                className={`px-4 md:px-6 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeFilter === key
                                    ? 'bg-green-900 text-white shadow-lg shadow-green-900/20'
                                    : 'text-gray-700 hover:text-green-900'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setShowCalendar(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-green-900 text-white shadow-lg shadow-green-900/20 whitespace-nowrap"
                    >
                        <CalendarDays size={18} />
                        {t("events.calendar") || "Calendar"}
                    </button>
                </div>

                {/* Events Grid - Matching WorkshopsPage style */}
                {filteredEvents.length === 0 ? (
                    <div className="text-center py-6 lg:py-16 text-gray-600 text-xl">
                        {t("events.no_events") || "No events match your search or filter."}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredEvents.map(event => {
                            const status = getEventStatus(event);
                            const available = status === 'upcoming' && event.status?.toLowerCase() !== 'closed';
                            const inCart = isInCart(event._id);

                            return (
                                <div
                                    key={event._id}
                                    className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-500 group flex flex-col cursor-pointer"
                                    onClick={() => navigate(`/events/${event.slug || event._id}`)}
                                >
                                    <div className="relative h-56 overflow-hidden">
                                        <img
                                            src={`${API_URL}${event.thumbnail || '/placeholder-event.jpg'}`}
                                            alt={event.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            onError={e => e.target.src = 'https://via.placeholder.com/600x400?text=Event'}
                                        />
                                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-green-900">
                                            {status === 'closed' ? 'Closed' : status.charAt(0).toUpperCase() + status.slice(1)}
                                        </div>
                                    </div>

                                    <div className="p-3 lg:p-6 flex-1 flex flex-col">
                                        <h3 className="text-2xl font-bold text-gray-900 mb-3 lg:mb-6 group-hover:text-green-900 transition-colors line-clamp-2">
                                            {event.name}
                                        </h3>
                                        <p className="text-gray-600 mb-3 lg:mb-6 line-clamp-2">
                                            {event.description}
                                        </p>

                                        <div className="grid grid-cols-2 gap-4 mb-3 lg:mb-6">
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <CalendarDays size={16} />
                                                <span>{format(new Date(event.startDate), 'MMM d, yyyy')}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <Clock size={16} />
                                                <span>{format(new Date(event.startDate), 'hh:mm a')}</span>
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-3 lg:pt-6 border-t border-gray-50 flex items-center justify-between">
                                            <div>
                                               <span className="text-xl font-bold text-green-900">
    {event.priceType === 'free' ? (t('common.free') !== 'common.free' ? t('common.free') : 'Free') : event.price > 0 
        ? `₹${event.price.toLocaleString('en-IN')}` 
        : t('common.as_per_consultation') || 'As per consultation'}
</span>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation(); // Prevent card navigation when clicking button
                                                    if (available) toggleCart(event);
                                                }}
                                                disabled={!available}
                                                className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-md ${!available
                                                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                                    : inCart
                                                        ? 'bg-green-100 text-green-900 hover:bg-green-200'
                                                        : 'bg-green-900 text-white hover:bg-green-800'
                                                    }`}
                                            >
                                                {!available ? t("events.not_available") || 'Not Available' : inCart ? t("events.added") || 'Added' : t("events.add_to_cart") || 'Add to Cart'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Calendar Modal */}
                {showCalendar && (
                    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-auto">
                        <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
                                <h2 className="text-2xl font-bold text-green-900 flex items-center gap-3">
                                    <CalendarIcon size={28} className="text-green-700" />
                                    2026 {t("events.calendar_title") || "Event Calendar"}
                                </h2>
                                <button
                                    onClick={() => setShowCalendar(false)}
                                    className="p-2 hover:bg-gray-100 rounded-full"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-8">
                                {Array.from({ length: 12 }, (_, month) => {
                                    const monthNum = month + 1;
                                    const firstDay = new Date(CURRENT_YEAR, month, 1);
                                    const daysInMonth = new Date(CURRENT_YEAR, month + 1, 0).getDate();
                                    const startWeekday = firstDay.getDay();

                                    return (
                                        <div key={month} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                            <h3 className="text-lg font-semibold text-center mb-3 text-green-800">
                                                {format(firstDay, 'MMMM')}
                                            </h3>
                                            <div className="grid grid-cols-7 gap-1 text-center text-xs">
                                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                                                    <div key={d} className="font-medium text-gray-500 py-1">{d}</div>
                                                ))}
                                                {Array.from({ length: startWeekday }, (_, i) => (
                                                    <div key={`empty-${i}`} className="py-2"></div>
                                                ))}
                                                {Array.from({ length: daysInMonth }, (_, i) => {
                                                    const day = i + 1;
                                                    const dateStr = `${CURRENT_YEAR}-${monthNum.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                                                    const style = getDayStyle(dateStr);
                                                    const dayEvents = eventsByDate[dateStr] || [];

                                                    return (
                                                        <div
                                                            key={day}
                                                            className={`py-2 rounded-lg relative ${style} min-h-[60px] flex flex-col justify-between`}
                                                        >
                                                            <span className="font-medium">{day}</span>
                                                            {dayEvents.length > 0 && (
                                                                <div className="text-[10px] leading-tight px-0.5 overflow-hidden">
                                                                    {dayEvents.map((ev, idx) => (
                                                                        <div key={idx} className="truncate">
                                                                            • {ev.shortName}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
};

export default Events;
