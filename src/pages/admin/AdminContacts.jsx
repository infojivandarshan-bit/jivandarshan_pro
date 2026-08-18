import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import api from '../../services/api';
import {
    Search,
    Filter,
    Mail,
    User,
    Clock,
    RefreshCcw,
    CheckCircle2,
    XCircle,
    MessageSquare,
    Trash2
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const getLocalizedAddress = (value, language = 'en') => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.en || value.hi || value.gu || '';
};

const AdminContacts = () => {
  const { user } = useAuth();
    const { language } = useLanguage();
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/contacts');
            // Assuming your API returns { success: true, data: [...], pagination: {...} }
            setContacts(response.data.data || response.data);
        } catch (error) {
            console.error('Failed to fetch contacts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await api.patch(`/admin/contacts/${id}/status`, { status: newStatus });
            setContacts(contacts.map(c => c._id === id ? { ...c, status: newStatus } : c));
        } catch (error) {
            console.error('Failed to update contact status:', error);
        }
    };

    const handleDeleteContact = async (id) => {
        if (!window.confirm('Are you sure you want to delete this message?')) return;
        try {
            await api.delete(`/admin/contacts/${id}`); // Optional: add DELETE endpoint if needed
            setContacts(contacts.filter(c => c._id !== id));
        } catch (error) {
            console.error('Failed to delete contact:', error);
        }
    };

    const filteredContacts = contacts.filter(contact => {
        const matchesSearch =
            contact.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (contact.phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (contact.selectedLocation?.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (contact.selectedLocation?.centerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.message.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusStyles = (status) => {
        switch (status) {
            case 'replied': return 'bg-green-50 text-green-700 border-green-100';
            case 'read': return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
            default: return 'bg-gray-50 text-gray-700 border-gray-100';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'replied': return <CheckCircle2 size={10} />;
            case 'read': return <MessageSquare size={10} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-8 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
                        Contact Messages
                    </h1>
                    <p className="text-gray-500 font-medium">
                        View and manage messages from the Contact Us form.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchContacts}
                        className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                        {['all', 'pending', 'read', 'replied'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                                    statusFilter === status
                                        ? 'bg-gray-900 text-white shadow-lg'
                                        : 'text-gray-400 hover:text-gray-900'
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, email, or message..."
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Sender</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Location</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Message</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="6" className="px-6 py-8">
                                            <div className="h-12 bg-gray-50 rounded-xl" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredContacts.length > 0 ? (
                                filteredContacts.map(contact => (
                                    <tr key={contact._id} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2">
                                                    <User size={14} className="text-gray-400" />
                                                    <span className="font-bold text-gray-900">{contact.fullName}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                    <Mail size={12} />
                                                    {contact.email}
                                                </div>
                                                {contact.phone && (
                                                    <div className="text-xs text-gray-500">
                                                        {contact.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 max-w-xs">
                                            <div className="text-sm text-gray-600">
                                                <p className="font-semibold text-gray-900">
                                                    {contact.selectedLocation?.centerName || 'No location selected'}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {contact.selectedLocation?.city || '-'}
                                                </p>
                                                {contact.selectedLocation?.address && (
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                        {getLocalizedAddress(contact.selectedLocation.address, language)}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 max-w-lg">
                                            <p className="text-sm text-gray-600 line-clamp-3 italic">
                                                "{contact.message}"
                                            </p>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                                <Clock size={12} />
                                                {new Date(contact.createdAt).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${getStatusStyles(contact.status)}`}>
                                                {getStatusIcon(contact.status)}
                                                {contact.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {contact.status !== 'read' && (
                                                    <button
                                                        onClick={() => handleStatusChange(contact._id, 'read')}
                                                        title="Mark as Read"
                                                        className="p-2 bg-white text-blue-600 border border-gray-100 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                                    >
                                                        <MessageSquare size={16} />
                                                    </button>
                                                )}
                                                {contact.status !== 'replied' && (
                                                    <button
                                                        onClick={() => handleStatusChange(contact._id, 'replied')}
                                                        title="Mark as Replied"
                                                        className="p-2 bg-white text-green-600 border border-gray-100 rounded-xl hover:bg-green-600 hover:text-white transition-all shadow-sm"
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteContact(contact._id)}
                                                    title="Delete"
                                                    className="p-2 bg-white text-gray-400 border border-gray-100 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center text-gray-400 font-bold">
                                        No contact messages found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminContacts;


// import React, { useState, useEffect } from 'react';
// import api from '../../services/api';
// import {
//     Search,
//     Filter,
//     Mail,
//     User,
//     Clock,
//     RefreshCcw,
//     CheckCircle2,
//     XCircle,
//     MessageSquare,
//     Trash2
// } from 'lucide-react';

// const AdminContacts = () => {
//     const [contacts, setContacts] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [searchTerm, setSearchTerm] = useState('');
//     const [statusFilter, setStatusFilter] = useState('all');

//     useEffect(() => {
//         fetchContacts();
//     }, []);

//     const fetchContacts = async () => {
//         setLoading(true);
//         try {
//             const response = await api.get('/admin/contacts');
//             // Assuming your API returns { success: true, data: [...], pagination: {...} }
//             setContacts(response.data.data || response.data);
//         } catch (error) {
//             console.error('Failed to fetch contacts:', error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleStatusChange = async (id, newStatus) => {
//         try {
//             await api.patch(`/admin/contacts/${id}/status`, { status: newStatus });
//             setContacts(contacts.map(c => c._id === id ? { ...c, status: newStatus } : c));
//         } catch (error) {
//             console.error('Failed to update contact status:', error);
//         }
//     };

//     const handleDeleteContact = async (id) => {
//         if (!window.confirm('Are you sure you want to delete this message?')) return;
//         try {
//             await api.delete(`/admin/contacts/${id}`); // Optional: add DELETE endpoint if needed
//             setContacts(contacts.filter(c => c._id !== id));
//         } catch (error) {
//             console.error('Failed to delete contact:', error);
//         }
//     };

//     const filteredContacts = contacts.filter(contact => {
//         const matchesSearch =
//             contact.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
//             contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
//             contact.message.toLowerCase().includes(searchTerm.toLowerCase());

//         const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;

//         return matchesSearch && matchesStatus;
//     });

//     const getStatusStyles = (status) => {
//         switch (status) {
//             case 'replied': return 'bg-green-50 text-green-700 border-green-100';
//             case 'read': return 'bg-blue-50 text-blue-700 border-blue-100';
//             case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
//             default: return 'bg-gray-50 text-gray-700 border-gray-100';
//         }
//     };

//     const getStatusIcon = (status) => {
//         switch (status) {
//             case 'replied': return <CheckCircle2 size={10} />;
//             case 'read': return <MessageSquare size={10} />;
//             default: return null;
//         }
//     };

//     return (
//         <div className="space-y-8 text-left">
//             {/* Header */}
//             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//                 <div>
//                     <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
//                         Contact Messages
//                     </h1>
//                     <p className="text-gray-500 font-medium">
//                         View and manage messages from the Contact Us form.
//                     </p>
//                 </div>
//                 <div className="flex items-center gap-3">
//                     <button
//                         onClick={fetchContacts}
//                         className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
//                     >
//                         <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
//                     </button>
//                     <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
//                         {['all', 'pending', 'read', 'replied'].map((status) => (
//                             <button
//                                 key={status}
//                                 onClick={() => setStatusFilter(status)}
//                                 className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
//                                     statusFilter === status
//                                         ? 'bg-gray-900 text-white shadow-lg'
//                                         : 'text-gray-400 hover:text-gray-900'
//                                 }`}
//                             >
//                                 {status}
//                             </button>
//                         ))}
//                     </div>
//                 </div>
//             </div>

//             {/* Search */}
//             <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
//                 <div className="relative flex-1 w-full">
//                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//                     <input
//                         type="text"
//                         placeholder="Search by name, email, or message..."
//                         className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                     />
//                 </div>
//             </div>

//             {/* Table */}
//             <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
//                 <div className="overflow-x-auto">
//                     <table className="w-full border-collapse">
//                         <thead>
//                             <tr className="bg-gray-50/50 border-b border-gray-50">
//                                 <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Sender</th>
//                                 <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Message</th>
//                                 <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Date</th>
//                                 <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
//                                 <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-50">
//                             {loading ? (
//                                 Array(5).fill(0).map((_, i) => (
//                                     <tr key={i} className="animate-pulse">
//                                         <td colSpan="5" className="px-6 py-8">
//                                             <div className="h-12 bg-gray-50 rounded-xl" />
//                                         </td>
//                                     </tr>
//                                 ))
//                             ) : filteredContacts.length > 0 ? (
//                                 filteredContacts.map(contact => (
//                                     <tr key={contact._id} className="group hover:bg-gray-50/50 transition-colors">
//                                         <td className="px-6 py-5">
//                                             <div className="flex flex-col gap-1">
//                                                 <div className="flex items-center gap-2">
//                                                     <User size={14} className="text-gray-400" />
//                                                     <span className="font-bold text-gray-900">{contact.fullName}</span>
//                                                 </div>
//                                                 <div className="flex items-center gap-1 text-xs text-gray-500">
//                                                     <Mail size={12} />
//                                                     {contact.email}
//                                                 </div>
//                                             </div>
//                                         </td>
//                                         <td className="px-6 py-5 max-w-lg">
//                                             <p className="text-sm text-gray-600 line-clamp-3 italic">
//                                                 "{contact.message}"
//                                             </p>
//                                         </td>
//                                         <td className="px-6 py-5 whitespace-nowrap">
//                                             <span className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
//                                                 <Clock size={12} />
//                                                 {new Date(contact.createdAt).toLocaleDateString('en-IN', {
//                                                     day: '2-digit',
//                                                     month: 'short',
//                                                     year: 'numeric'
//                                                 })}
//                                             </span>
//                                         </td>
//                                         <td className="px-6 py-5 whitespace-nowrap">
//                                             <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${getStatusStyles(contact.status)}`}>
//                                                 {getStatusIcon(contact.status)}
//                                                 {contact.status}
//                                             </span>
//                                         </td>
//                                         <td className="px-6 py-5 text-right">
//                                             <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                                                 {contact.status !== 'read' && (
//                                                     <button
//                                                         onClick={() => handleStatusChange(contact._id, 'read')}
//                                                         title="Mark as Read"
//                                                         className="p-2 bg-white text-blue-600 border border-gray-100 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
//                                                     >
//                                                         <MessageSquare size={16} />
//                                                     </button>
//                                                 )}
//                                                 {contact.status !== 'replied' && (
//                                                     <button
//                                                         onClick={() => handleStatusChange(contact._id, 'replied')}
//                                                         title="Mark as Replied"
//                                                         className="p-2 bg-white text-green-600 border border-gray-100 rounded-xl hover:bg-green-600 hover:text-white transition-all shadow-sm"
//                                                     >
//                                                         <CheckCircle2 size={16} />
//                                                     </button>
//                                                 )}
//                                                 <button
//                                                     onClick={() => handleDeleteContact(contact._id)}
//                                                     title="Delete"
//                                                     className="p-2 bg-white text-gray-400 border border-gray-100 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
//                                                 >
//                                                     <Trash2 size={16} />
//                                                 </button>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))
//                             ) : (
//                                 <tr>
//                                     <td colSpan="5" className="px-6 py-20 text-center text-gray-400 font-bold">
//                                         No contact messages found.
//                                     </td>
//                                 </tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default AdminContacts;