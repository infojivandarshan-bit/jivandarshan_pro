
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
    Search,
    RefreshCcw,
    CreditCard,
    ArrowUpRight,
    TrendingUp,
    Calendar,
    Filter,
    SearchX,
    ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [expandedRow, setExpandedRow] = useState(null);

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/payments?limit=200');
            setPayments(response.data.data || []);
            setCurrentPage(1);
        } catch (error) {
            toast.error('Failed to fetch payments');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredPayments = payments.filter((payment) => {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
            (payment.customerName || '').toLowerCase().includes(searchLower) ||
              (payment.phone || '').toLowerCase().includes(searchLower) ||
            (payment.email || '').toLowerCase().includes(searchLower) ||
            (payment.transactionId || '').toLowerCase().includes(searchLower) ||
            (payment.item || '').toLowerCase().includes(searchLower);

        const statusLower = (payment.status || '').toLowerCase();
        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'paid' &&
                (statusLower === 'paid' || statusLower === 'completed' || statusLower === 'active')) ||
            (statusFilter === 'pending' &&
                statusLower !== 'paid' &&
                statusLower !== 'completed' &&
                statusLower !== 'active');

        return matchesSearch && matchesStatus;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredPayments.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
    const totalRevenue = payments.reduce((acc, payment) => acc + Number(payment.amount || 0), 0);

    return (
        <div className="space-y-8 text-left">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="mb-2 text-4xl font-black uppercase tracking-tighter text-gray-900">Payment Transactions</h1>
                    <p className="font-medium text-gray-500">MongoDB me save huye online payments yahan dikh rahe hain.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchPayments}
                        className="rounded-2xl border border-gray-100 bg-white p-3 text-gray-600 shadow-sm transition-all hover:bg-gray-50"
                    >
                        <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="hidden items-center gap-2 rounded-2xl bg-green-900 px-4 py-2 text-white shadow-lg shadow-green-900/10 md:flex">
                        <TrendingUp size={16} />
                        <span className="text-sm font-black">Mongo Payments</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-900 text-white">
                        <TrendingUp size={24} />
                    </div>
                    <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Total Revenue</p>
                    <h3 className="text-3xl font-black text-gray-900">Rs {totalRevenue.toLocaleString('en-IN')}</h3>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                        <CreditCard size={24} />
                    </div>
                    <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Total Transactions</p>
                    <h3 className="text-3xl font-black text-gray-900">{payments.length}</h3>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-600 text-white">
                        <ArrowUpRight size={24} />
                    </div>
                    <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Recent Success</p>
                    <h3 className="text-3xl font-black text-gray-900">
                        {payments.length ? `${Math.round((payments.filter((p) => ['paid', 'completed', 'active'].includes((p.status || '').toLowerCase())).length / payments.length) * 100)}%` : '0%'}
                    </h3>
                </motion.div>
            </div>

            <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-gray-100 bg-white p-4 shadow-sm md:flex-row">
                <div className="relative w-full flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search transactions, customers or items..."
                        className="w-full rounded-2xl border border-transparent bg-gray-50 py-3 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-gray-200 focus:bg-white"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>
                <div className="flex w-full items-center gap-2 md:w-auto">
                    <Filter className="ml-2 text-gray-400" size={18} />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="cursor-pointer rounded-2xl border border-transparent bg-gray-50 px-4 py-3 text-sm font-black uppercase tracking-widest text-gray-600 outline-none transition-all focus:bg-white"
                    >
                        <option value="all">All Status</option>
                        <option value="paid">Successful</option>
                        <option value="pending">Pending/Others</option>
                    </select>
                </div>
            </div>

            <div className="overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-gray-50 bg-gray-50/50">
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Transaction / Item</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Customer</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Amount</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Date</th>
                                <th className="px-8 py-6 text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Status</th>
                                <th className="px-8 py-6 text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            <AnimatePresence mode="popLayout">
                                {loading ? (
                                    Array(5).fill(0).map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan="6" className="px-8 py-10">
                                                <div className="mb-4 h-4 w-3/4 rounded-full bg-gray-100" />
                                                <div className="h-4 w-1/2 rounded-full bg-gray-50" />
                                            </td>
                                        </tr>
                                    ))
                                ) : currentItems.length > 0 ? (
                                    currentItems.map((payment, idx) => (
                                        <React.Fragment key={payment.id || idx}>
                                            <motion.tr
                                                layout
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                onClick={() => setExpandedRow(expandedRow === (payment.id || idx) ? null : (payment.id || idx))}
                                                className={`group cursor-pointer transition-colors ${expandedRow === (payment.id || idx) ? 'bg-green-50/50' : 'hover:bg-gray-50/50'}`}
                                            >
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black text-gray-900 transition-colors group-hover:text-green-900">
                                                            {payment.transactionId}
                                                        </span>
                                                        <span className="max-w-[220px] truncate text-[11px] font-bold text-gray-400">
                                                            {payment.item}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black text-gray-900">{payment.customerName}</span>
                                                        <span className="text-[11px] font-bold text-gray-400">
                                                            {payment.email && payment.email !== 'N/A' ? payment.email : payment.phone || 'N/A'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black text-green-900">Rs {Number(payment.amount || 0).toLocaleString('en-IN')}</span>
                                                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                                            {payment.method} {payment.source ? `- ${payment.source}` : ''}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                                                        <Calendar size={14} className="text-gray-300" />
                                                        {payment.date
                                                            ? new Date(payment.date).toLocaleDateString(undefined, {
                                                                year: 'numeric',
                                                                month: 'short',
                                                                day: 'numeric'
                                                            })
                                                            : 'N/A'}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className={`rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                                                        ['paid', 'completed', 'active'].includes((payment.status || '').toLowerCase())
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-orange-100 text-orange-700'
                                                    }`}>
                                                        {payment.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <div className={`inline-flex rounded-xl p-2 transition-all ${expandedRow === (payment.id || idx) ? 'bg-green-100 text-green-900' : 'bg-gray-50 text-gray-400'}`}>
                                                        <ExternalLink size={16} />
                                                    </div>
                                                </td>
                                            </motion.tr>

                                            <AnimatePresence>
                                                {expandedRow === (payment.id || idx) && (
                                                    <motion.tr
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="bg-gray-50/30"
                                                    >
                                                        <td colSpan="6" className="border-b border-gray-100 px-8 py-4">
                                                            <div className="grid grid-cols-1 gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
                                                                <div className="space-y-1">
                                                                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Shopify IDs</p>
                                                                    <div className="space-y-2">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-bold text-gray-500">Draft Order ID</span>
                                                                            <span className="break-all text-xs font-black text-gray-900">{payment.shopifyDraftOrderId || 'N/A'}</span>
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-bold text-gray-500">Order ID</span>
                                                                            <span className="text-xs font-black text-gray-900">{payment.shopifyOrderId || 'N/A'}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="space-y-1">
                                                                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Cashfree Details</p>
                                                                    <div className="space-y-2">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-bold text-gray-500">Order ID</span>
                                                                            <span className="break-all text-xs font-black text-gray-900">{payment.cashfreeOrderId || 'N/A'}</span>
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-bold text-gray-500">Payment ID</span>
                                                                            <span className="break-all text-xs font-black text-gray-900">{payment.cashfreePaymentId || 'N/A'}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="space-y-1 lg:col-span-2">
                                                                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Security & Verification</p>
                                                                    <div className="space-y-2">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-bold text-gray-500">Signature Hash</span>
                                                                            <span className="break-all rounded-lg bg-gray-50 p-2 font-mono text-[10px] font-medium text-gray-600">
                                                                                {payment.cashfreeSignature || 'N/A'}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </motion.tr>
                                                )}
                                            </AnimatePresence>
                                        </React.Fragment>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-8 py-32 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gray-50 text-gray-300">
                                                    <SearchX size={32} />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-xl font-black text-gray-900">No transactions found</p>
                                                    <p className="text-sm font-medium text-gray-400">Try adjusting your filters or search terms.</p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-50 bg-gray-50/50 px-8 py-6 md:flex-row">
                        <div className="text-xs font-bold uppercase tracking-widest text-gray-400">
                            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredPayments.length)} of {filteredPayments.length} results
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="rounded-xl border border-gray-100 bg-white px-4 py-2 text-sm font-black text-gray-600 shadow-sm transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Previous
                            </button>

                            <div className="flex items-center gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter((page) => page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1))
                                    .map((page, idx, array) => (
                                        <React.Fragment key={page}>
                                            {idx > 0 && array[idx - 1] !== page - 1 && <span className="text-gray-300">...</span>}
                                            <button
                                                onClick={() => setCurrentPage(page)}
                                                className={`h-10 w-10 rounded-xl text-sm font-black transition-all ${
                                                    currentPage === page
                                                        ? 'bg-green-900 text-white shadow-lg shadow-green-900/20'
                                                        : 'border border-gray-100 bg-white text-gray-500 shadow-sm hover:bg-gray-50'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        </React.Fragment>
                                    ))}
                            </div>

                            <button
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="rounded-xl border border-gray-100 bg-white px-4 py-2 text-sm font-black text-gray-600 shadow-sm transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPayments;








// import React, { useEffect, useState } from 'react';
// import api from '../../services/api';
// import {
//     Search,
//     RefreshCcw,
//     CreditCard,
//     ArrowUpRight,
//     TrendingUp,
//     Calendar,
//     Filter,
//     SearchX,
//     ExternalLink
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { toast } from 'react-hot-toast';

// const AdminPayments = () => {
//     const [payments, setPayments] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [searchTerm, setSearchTerm] = useState('');
//     const [statusFilter, setStatusFilter] = useState('paid');
//     const [currentPage, setCurrentPage] = useState(1);
//     const [itemsPerPage] = useState(10);
//     const [expandedRow, setExpandedRow] = useState(null);

//     useEffect(() => {
//         fetchPayments();
//     }, []);

//     const fetchPayments = async () => {
//         setLoading(true);
//         try {
//             const response = await api.get('/admin/payments?limit=200');
//             setPayments(response.data.data || []);
//             setCurrentPage(1);
//         } catch (error) {
//             toast.error('Failed to fetch payments');
//             console.error(error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const filteredPayments = payments.filter((payment) => {
//         const searchLower = searchTerm.toLowerCase();
//         const matchesSearch =
//             (payment.customerName || '').toLowerCase().includes(searchLower) ||
//             (payment.email || '').toLowerCase().includes(searchLower) ||
//             (payment.transactionId || '').toLowerCase().includes(searchLower) ||
//             (payment.item || '').toLowerCase().includes(searchLower);

//         const statusLower = (payment.status || '').toLowerCase();
//         const matchesStatus =
//             statusFilter === 'all' ||
//             (statusFilter === 'paid' &&
//                 (statusLower === 'paid' || statusLower === 'completed' || statusLower === 'active')) ||
//             (statusFilter === 'pending' &&
//                 statusLower !== 'paid' &&
//                 statusLower !== 'completed' &&
//                 statusLower !== 'active');

//         return matchesSearch && matchesStatus;
//     });

//     const indexOfLastItem = currentPage * itemsPerPage;
//     const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//     const currentItems = filteredPayments.slice(indexOfFirstItem, indexOfLastItem);
//     const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
//     const totalRevenue = payments.reduce((acc, payment) => acc + Number(payment.amount || 0), 0);

//     return (
//         <div className="space-y-8 text-left">
//             <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
//                 <div>
//                     <h1 className="mb-2 text-4xl font-black uppercase tracking-tighter text-gray-900">Payment Transactions</h1>
//                     <p className="font-medium text-gray-500">MongoDB me save huye online payments yahan dikh rahe hain.</p>
//                 </div>
//                 <div className="flex items-center gap-3">
//                     <button
//                         onClick={fetchPayments}
//                         className="rounded-2xl border border-gray-100 bg-white p-3 text-gray-600 shadow-sm transition-all hover:bg-gray-50"
//                     >
//                         <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
//                     </button>
//                     <div className="hidden items-center gap-2 rounded-2xl bg-green-900 px-4 py-2 text-white shadow-lg shadow-green-900/10 md:flex">
//                         <TrendingUp size={16} />
//                         <span className="text-sm font-black">Mongo Payments</span>
//                     </div>
//                 </div>
//             </div>

//             <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.1 }}
//                     className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
//                 >
//                     <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-900 text-white">
//                         <TrendingUp size={24} />
//                     </div>
//                     <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Total Revenue</p>
//                     <h3 className="text-3xl font-black text-gray-900">Rs {totalRevenue.toLocaleString('en-IN')}</h3>
//                 </motion.div>

//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.2 }}
//                     className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
//                 >
//                     <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
//                         <CreditCard size={24} />
//                     </div>
//                     <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Total Transactions</p>
//                     <h3 className="text-3xl font-black text-gray-900">{payments.length}</h3>
//                 </motion.div>

//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     transition={{ delay: 0.3 }}
//                     className="rounded-[2.5rem] border border-gray-100 bg-white p-6 shadow-sm"
//                 >
//                     <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-600 text-white">
//                         <ArrowUpRight size={24} />
//                     </div>
//                     <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Recent Success</p>
//                     <h3 className="text-3xl font-black text-gray-900">
//                         {payments.length ? `${Math.round((payments.filter((p) => ['paid', 'completed', 'active'].includes((p.status || '').toLowerCase())).length / payments.length) * 100)}%` : '0%'}
//                     </h3>
//                 </motion.div>
//             </div>

//             <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-gray-100 bg-white p-4 shadow-sm md:flex-row">
//                 <div className="relative w-full flex-1">
//                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//                     <input
//                         type="text"
//                         placeholder="Search transactions, customers or items..."
//                         className="w-full rounded-2xl border border-transparent bg-gray-50 py-3 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-gray-200 focus:bg-white"
//                         value={searchTerm}
//                         onChange={(e) => {
//                             setSearchTerm(e.target.value);
//                             setCurrentPage(1);
//                         }}
//                     />
//                 </div>
//                 <div className="flex w-full items-center gap-2 md:w-auto">
//                     <Filter className="ml-2 text-gray-400" size={18} />
//                     <select
//                         value={statusFilter}
//                         onChange={(e) => {
//                             setStatusFilter(e.target.value);
//                             setCurrentPage(1);
//                         }}
//                         className="cursor-pointer rounded-2xl border border-transparent bg-gray-50 px-4 py-3 text-sm font-black uppercase tracking-widest text-gray-600 outline-none transition-all focus:bg-white"
//                     >
//                         <option value="all">All Status</option>
//                         <option value="paid">Successful</option>
//                         <option value="pending">Pending/Others</option>
//                     </select>
//                 </div>
//             </div>

//             <div className="overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-sm">
//                 <div className="overflow-x-auto">
//                     <table className="w-full border-collapse text-left">
//                         <thead>
//                             <tr className="border-b border-gray-50 bg-gray-50/50">
//                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Transaction / Item</th>
//                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Customer</th>
//                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Amount</th>
//                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Date</th>
//                                 <th className="px-8 py-6 text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Status</th>
//                                 <th className="px-8 py-6 text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Details</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-50">
//                             <AnimatePresence mode="popLayout">
//                                 {loading ? (
//                                     Array(5).fill(0).map((_, i) => (
//                                         <tr key={i} className="animate-pulse">
//                                             <td colSpan="6" className="px-8 py-10">
//                                                 <div className="mb-4 h-4 w-3/4 rounded-full bg-gray-100" />
//                                                 <div className="h-4 w-1/2 rounded-full bg-gray-50" />
//                                             </td>
//                                         </tr>
//                                     ))
//                                 ) : currentItems.length > 0 ? (
//                                     currentItems.map((payment, idx) => (
//                                         <React.Fragment key={payment.id || idx}>
//                                             <motion.tr
//                                                 layout
//                                                 initial={{ opacity: 0 }}
//                                                 animate={{ opacity: 1 }}
//                                                 exit={{ opacity: 0 }}
//                                                 onClick={() => setExpandedRow(expandedRow === (payment.id || idx) ? null : (payment.id || idx))}
//                                                 className={`group cursor-pointer transition-colors ${expandedRow === (payment.id || idx) ? 'bg-green-50/50' : 'hover:bg-gray-50/50'}`}
//                                             >
//                                                 <td className="px-8 py-6">
//                                                     <div className="flex flex-col">
//                                                         <span className="text-sm font-black text-gray-900 transition-colors group-hover:text-green-900">
//                                                             {payment.transactionId}
//                                                         </span>
//                                                         <span className="max-w-[220px] truncate text-[11px] font-bold text-gray-400">
//                                                             {payment.item}
//                                                         </span>
//                                                     </div>
//                                                 </td>
//                                                 <td className="px-8 py-6">
//                                                     <div className="flex flex-col">
//                                                         <span className="text-sm font-black text-gray-900">{payment.customerName}</span>
//                                                         <span className="text-[11px] font-bold text-gray-400">{payment.email}</span>
//                                                     </div>
//                                                 </td>
//                                                 <td className="px-8 py-6">
//                                                     <div className="flex flex-col">
//                                                         <span className="text-sm font-black text-green-900">Rs {Number(payment.amount || 0).toLocaleString('en-IN')}</span>
//                                                         <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{payment.method}</span>
//                                                     </div>
//                                                 </td>
//                                                 <td className="px-8 py-6">
//                                                     <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
//                                                         <Calendar size={14} className="text-gray-300" />
//                                                         {new Date(payment.date).toLocaleDateString(undefined, {
//                                                             year: 'numeric',
//                                                             month: 'short',
//                                                             day: 'numeric'
//                                                         })}
//                                                     </div>
//                                                 </td>
//                                                 <td className="px-8 py-6 text-center">
//                                                     <span className={`rounded-full px-4 py-1.5 text-[10px] font-black uppercase tracking-widest ${
//                                                         ['paid', 'completed', 'active'].includes((payment.status || '').toLowerCase())
//                                                             ? 'bg-green-100 text-green-700'
//                                                             : 'bg-orange-100 text-orange-700'
//                                                     }`}>
//                                                         {payment.status}
//                                                     </span>
//                                                 </td>
//                                                 <td className="px-8 py-6 text-center">
//                                                     <div className={`inline-flex rounded-xl p-2 transition-all ${expandedRow === (payment.id || idx) ? 'bg-green-100 text-green-900' : 'bg-gray-50 text-gray-400'}`}>
//                                                         <ExternalLink size={16} />
//                                                     </div>
//                                                 </td>
//                                             </motion.tr>

//                                             <AnimatePresence>
//                                                 {expandedRow === (payment.id || idx) && (
//                                                     <motion.tr
//                                                         initial={{ opacity: 0, height: 0 }}
//                                                         animate={{ opacity: 1, height: 'auto' }}
//                                                         exit={{ opacity: 0, height: 0 }}
//                                                         className="bg-gray-50/30"
//                                                     >
//                                                         <td colSpan="6" className="border-b border-gray-100 px-8 py-4">
//                                                             <div className="grid grid-cols-1 gap-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
//                                                                 <div className="space-y-1">
//                                                                     <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Shopify IDs</p>
//                                                                     <div className="space-y-2">
//                                                                         <div className="flex flex-col">
//                                                                             <span className="text-[10px] font-bold text-gray-500">Draft Order ID</span>
//                                                                             <span className="break-all text-xs font-black text-gray-900">{payment.shopifyDraftOrderId || 'N/A'}</span>
//                                                                         </div>
//                                                                         <div className="flex flex-col">
//                                                                             <span className="text-[10px] font-bold text-gray-500">Order ID</span>
//                                                                             <span className="text-xs font-black text-gray-900">{payment.shopifyOrderId || 'N/A'}</span>
//                                                                         </div>
//                                                                     </div>
//                                                                 </div>

//                                                                 <div className="space-y-1">
//                                                                     <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Cashfree Details</p>
//                                                                     <div className="space-y-2">
//                                                                         <div className="flex flex-col">
//                                                                             <span className="text-[10px] font-bold text-gray-500">Order ID</span>
//                                                                             <span className="break-all text-xs font-black text-gray-900">{payment.cashfreeOrderId || 'N/A'}</span>
//                                                                         </div>
//                                                                         <div className="flex flex-col">
//                                                                             <span className="text-[10px] font-bold text-gray-500">Payment ID</span>
//                                                                             <span className="break-all text-xs font-black text-gray-900">{payment.cashfreePaymentId || 'N/A'}</span>
//                                                                         </div>
//                                                                     </div>
//                                                                 </div>

//                                                                 <div className="space-y-1 lg:col-span-2">
//                                                                     <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Security & Verification</p>
//                                                                     <div className="space-y-2">
//                                                                         <div className="flex flex-col">
//                                                                             <span className="text-[10px] font-bold text-gray-500">Signature Hash</span>
//                                                                             <span className="break-all rounded-lg bg-gray-50 p-2 font-mono text-[10px] font-medium text-gray-600">
//                                                                                 {payment.cashfreeSignature || 'N/A'}
//                                                                             </span>
//                                                                         </div>
//                                                                     </div>
//                                                                 </div>
//                                                             </div>
//                                                         </td>
//                                                     </motion.tr>
//                                                 )}
//                                             </AnimatePresence>
//                                         </React.Fragment>
//                                     ))
//                                 ) : (
//                                     <tr>
//                                         <td colSpan="6" className="px-8 py-32 text-center">
//                                             <div className="flex flex-col items-center gap-4">
//                                                 <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gray-50 text-gray-300">
//                                                     <SearchX size={32} />
//                                                 </div>
//                                                 <div className="space-y-1">
//                                                     <p className="text-xl font-black text-gray-900">No transactions found</p>
//                                                     <p className="text-sm font-medium text-gray-400">Try adjusting your filters or search terms.</p>
//                                                 </div>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 )}
//                             </AnimatePresence>
//                         </tbody>
//                     </table>
//                 </div>

//                 {!loading && totalPages > 1 && (
//                     <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-50 bg-gray-50/50 px-8 py-6 md:flex-row">
//                         <div className="text-xs font-bold uppercase tracking-widest text-gray-400">
//                             Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredPayments.length)} of {filteredPayments.length} results
//                         </div>
//                         <div className="flex items-center gap-2">
//                             <button
//                                 onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//                                 disabled={currentPage === 1}
//                                 className="rounded-xl border border-gray-100 bg-white px-4 py-2 text-sm font-black text-gray-600 shadow-sm transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
//                             >
//                                 Previous
//                             </button>

//                             <div className="flex items-center gap-1">
//                                 {Array.from({ length: totalPages }, (_, i) => i + 1)
//                                     .filter((page) => page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1))
//                                     .map((page, idx, array) => (
//                                         <React.Fragment key={page}>
//                                             {idx > 0 && array[idx - 1] !== page - 1 && <span className="text-gray-300">...</span>}
//                                             <button
//                                                 onClick={() => setCurrentPage(page)}
//                                                 className={`h-10 w-10 rounded-xl text-sm font-black transition-all ${
//                                                     currentPage === page
//                                                         ? 'bg-green-900 text-white shadow-lg shadow-green-900/20'
//                                                         : 'border border-gray-100 bg-white text-gray-500 shadow-sm hover:bg-gray-50'
//                                                 }`}
//                                             >
//                                                 {page}
//                                             </button>
//                                         </React.Fragment>
//                                     ))}
//                             </div>

//                             <button
//                                 onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
//                                 disabled={currentPage === totalPages}
//                                 className="rounded-xl border border-gray-100 bg-white px-4 py-2 text-sm font-black text-gray-600 shadow-sm transition-all hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
//                             >
//                                 Next
//                             </button>
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default AdminPayments;
