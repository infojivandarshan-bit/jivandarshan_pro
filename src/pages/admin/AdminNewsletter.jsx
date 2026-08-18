import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import api from '../../services/api';
import {
  Search,
  RefreshCcw,
  Mail,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
} from 'lucide-react';

const AdminNewsletter = () => {
  const { user } = useAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => { fetchSubscribers(); }, []);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/newsletters');
      setSubscribers(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch subscribers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async (id) => {
    if (!window.confirm('Mark this subscriber as unsubscribed?')) return;
    try {
      await api.patch(`/admin/newsletters/${id}/unsubscribe`);
      setSubscribers(subscribers.map(s => s._id === id ? { ...s, status: 'unsubscribed' } : s));
    } catch (error) { console.error('Failed to unsubscribe:', error); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this subscriber?')) return;
    try {
      await api.delete(`/admin/newsletters/${id}`);
      setSubscribers(subscribers.filter(s => s._id !== id));
    } catch (error) { console.error('Failed to delete:', error); }
  };

  const filteredSubscribers = subscribers.filter(sub => {
    const matchesSearch = sub.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyles = (status) =>
    status === 'subscribed' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100';

  return (
    <div className="space-y-8 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">Newsletter Subscribers</h1>
          <p className="text-gray-500 font-medium">Manage email subscribers from the newsletter form.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchSubscribers} className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
            <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
            {['all', 'subscribed', 'unsubscribed'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${statusFilter === status ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}>
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search by email..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-50">
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Subscriber</th>
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Subscribed On</th>
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="4" className="px-6 py-8"><div className="h-12 bg-gray-50 rounded-xl" /></td>
                  </tr>
                ))
              ) : filteredSubscribers.length > 0 ? (
                filteredSubscribers.map((sub) => (
                  <tr key={sub._id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <Mail size={16} className="text-gray-400" />
                        <span className="font-bold text-gray-900">{sub.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(sub.subscribedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyles(sub.status)}`}>
                        {sub.status === 'subscribed' ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {sub.status === 'subscribed' && hasPermission(user, 'newsletter:update') && (
                          <button onClick={() => handleUnsubscribe(sub._id)} title="Unsubscribe"
                            className="p-2 bg-white text-red-600 border border-gray-100 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm">
                            <XCircle size={16} />
                          </button>
                        )}
                        {hasPermission(user, 'newsletter:delete') && (
                          <button onClick={() => handleDelete(sub._id)} title="Delete"
                            className="p-2 bg-white text-gray-400 border border-gray-100 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center text-gray-400 font-bold">No subscribers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminNewsletter;
