import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, BookOpen, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL;

const AdminEBooks = () => {
    const [ebooks, setEBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchEBooks();
    }, []);

    const fetchEBooks = async () => {
        try {
            const { data } = await api.get(`${API_URL}/api/v1/admin/ebooks`);
            setEBooks(data.data);
        } catch (error) {
            toast.error('Failed to load E-Books');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this E-Book?')) return;
        try {
            await api.delete(`${API_URL}/api/v1/admin/ebooks/${id}`);
            toast.success('E-Book deleted successfully');
            fetchEBooks();
        } catch (error) {
            toast.error('Failed to delete E-Book');
        }
    };

    const filteredEBooks = ebooks.filter(book =>
        book.title?.en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">E-Books</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage your digital book library and pricing.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search E-Books..."
                            className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 w-full sm:w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Link
                        to="/admin/ebooks/create"
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                        <Plus size={18} />
                        <span>Add E-Book</span>
                    </Link>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : filteredEBooks.length === 0 ? (
                    <div className="p-12 text-center">
                        <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No E-Books found</h3>
                        <p className="text-gray-500 mt-2">Get started by creating a new E-Book linking to a PDF.</p>
                        <Link
                            to="/admin/ebooks/create"
                            className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-medium hover:bg-green-100 transition-colors"
                        >
                            <Plus size={18} />
                            Add your first E-Book
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 border-b border-gray-100">
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Book Info</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredEBooks.map((book) => (
                                    <tr key={book._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                    {book.pdfLibraryId?.thumbnail ? (
                                                        <img
                                                            src={`${API_URL}/${book.pdfLibraryId.thumbnail.replace(/^\/+/, '')}`}
                                                            alt={book.title?.en}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => { e.target.src = ''; e.target.className = 'hidden'; }}
                                                        />
                                                    ) : (
                                                        <BookOpen size={24} className="text-gray-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-gray-900">{book.title?.en}</h4>
                                                    <p className="text-xs text-gray-500 mt-0.5">By {book.author}</p>
                                                    {!book.pdfLibraryId && (
                                                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-red-600 bg-red-50 px-2 py-0.5 rounded-full font-medium">
                                                            <AlertCircle size={10} /> Broken PDF Link
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-semibold text-gray-900">₹{book.price}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                                                book.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {book.status === 'active' ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/admin/ebooks/edit/${book._id}`}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(book._id)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminEBooks;
