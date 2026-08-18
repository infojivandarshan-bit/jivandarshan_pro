import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, FileText, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import PdfPickerModal from '../../components/admin/PdfPickerModal';

const API_URL = import.meta.env.VITE_API_URL;

const AdminEBookForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditing);
    const [showPdfPicker, setShowPdfPicker] = useState(false);
    const [selectedPdf, setSelectedPdf] = useState(null);
    const [activeLang, setActiveLang] = useState('en');

    const languages = [
        { code: 'en', label: 'English' },
        { code: 'hi', label: 'Hindi' },
        { code: 'gu', label: 'Gujarati' }
    ];

    const [formData, setFormData] = useState({
        title: { en: '', hi: '', gu: '' },
        description: { en: '', hi: '', gu: '' },
        author: '',
        price: '',
        duration: '',
        date: '',
        time: '',
        status: 'active',
        pdfLibraryId: ''
    });

    useEffect(() => {
        if (isEditing) {
            fetchEBook();
        }
    }, [id]);

    const fetchEBook = async () => {
        try {
            const { data } = await api.get(`${API_URL}/api/v1/admin/ebooks/${id}`);
            const ebook = data.data;
            setFormData({
                title: ebook.title || { en: '', hi: '', gu: '' },
                description: ebook.description || { en: '', hi: '', gu: '' },
                author: ebook.author || '',
                price: ebook.price || '',
                duration: ebook.duration || '',
                date: ebook.date ? new Date(ebook.date).toISOString().split('T')[0] : '',
                time: ebook.time || '',
                status: ebook.status || 'active',
                pdfLibraryId: ebook.pdfLibraryId?._id || ''
            });
            if (ebook.pdfLibraryId) {
                setSelectedPdf(ebook.pdfLibraryId);
            }
        } catch (error) {
            toast.error('Failed to fetch E-Book details');
            navigate('/admin/ebooks');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handlePdfSelect = (pdfItem) => {
        setSelectedPdf(pdfItem);
        setFormData(prev => ({ ...prev, pdfLibraryId: pdfItem._id }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const hasTitle = formData.title.en || formData.title.hi || formData.title.gu;

        if (!hasTitle || !formData.author || !formData.price || !formData.pdfLibraryId) {
            toast.error('Please fill all required fields and select a PDF.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                price: Number(formData.price)
            };

            if (isEditing) {
                await api.put(`${API_URL}/api/v1/admin/ebooks/${id}`, payload);
                toast.success('E-Book updated successfully');
            } else {
                await api.post(`${API_URL}/api/v1/admin/ebooks`, payload);
                toast.success('E-Book created successfully');
            }
            navigate('/admin/ebooks');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save E-Book');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <Link to="/admin/ebooks" className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit E-Book' : 'Create E-Book'}</h1>
                    <p className="text-sm text-gray-500 mt-1">{isEditing ? 'Update existing ebook details' : 'Add a new digital book to your store'}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* PDF Linking Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Link PDF Asset</h2>
                    
                    {selectedPdf ? (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-green-50/50 border border-green-100 rounded-xl">
                            <div className="flex items-center gap-4 mb-4 sm:mb-0">
                                <div className="w-12 h-16 bg-white rounded-lg shadow-sm overflow-hidden flex items-center justify-center border border-gray-100">
                                    {selectedPdf.thumbnail ? (
                                        <img src={`${API_URL}/${selectedPdf.thumbnail.replace(/^\/+/, '')}`} alt="PDF Thumbnail" className="w-full h-full object-cover" />
                                    ) : (
                                        <FileText size={24} className="text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <CheckCircle size={16} className="text-green-600" />
                                        <h3 className="font-semibold text-gray-900">{selectedPdf.title || selectedPdf.filename || 'Selected PDF'}</h3>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 font-mono">{selectedPdf._id}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPdfPicker(true)}
                                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Change PDF
                            </button>
                        </div>
                    ) : (
                        <div className="text-center p-8 border-2 border-dashed border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                            <FileText size={40} className="mx-auto text-gray-300 mb-3" />
                            <h3 className="text-sm font-semibold text-gray-900 mb-1">No PDF selected</h3>
                            <p className="text-xs text-gray-500 mb-4">You must link a PDF from the library to sell an E-Book</p>
                            <button
                                type="button"
                                onClick={() => setShowPdfPicker(true)}
                                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                            >
                                Select PDF from Library
                            </button>
                        </div>
                    )}
                </div>

                {/* Details Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h2 className="text-lg font-bold text-gray-900">E-Book Details</h2>
                        <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    type="button"
                                    onClick={() => setActiveLang(lang.code)}
                                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                                        activeLang === lang.code 
                                            ? 'bg-white text-gray-900 shadow-sm' 
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    {lang.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Title ({languages.find(l => l.code === activeLang).label}) {activeLang === 'en' ? '*' : ''}</label>
                            <input
                                type="text"
                                name={`title.${activeLang}`}
                                value={formData.title[activeLang]}
                                onChange={handleChange}
                                required={activeLang === 'en'}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                                placeholder={`Enter book title in ${languages.find(l => l.code === activeLang).label}`}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Author *</label>
                            <input
                                type="text"
                                name="author"
                                value={formData.author}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                                placeholder="Author name"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                min="0"
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                                placeholder="0"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                            <input
                                type="text"
                                name="duration"
                                value={formData.duration}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                                placeholder="e.g. 2 hours"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                            <input
                                type="time"
                                name="time"
                                value={formData.time}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description ({languages.find(l => l.code === activeLang).label})</label>
                        <textarea
                            name={`description.${activeLang}`}
                            value={formData.description[activeLang]}
                            onChange={handleChange}
                            rows="4"
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
                            placeholder={`Enter description in ${languages.find(l => l.code === activeLang).label}...`}
                        ></textarea>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                        <Link
                            to="/admin/ebooks"
                            className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading || !formData.pdfLibraryId}
                            className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <Save size={18} />
                                    {isEditing ? 'Update E-Book' : 'Save E-Book'}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>

            {/* Render PDF Picker Modal */}
            <PdfPickerModal
                isOpen={showPdfPicker}
                onClose={() => setShowPdfPicker(false)}
                onSelect={handlePdfSelect}
            />
        </div>
    );
};

export default AdminEBookForm;
