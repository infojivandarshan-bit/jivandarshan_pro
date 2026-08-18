import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminNotFound = () => {
    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
            >
                <div className="w-24 h-24 bg-gray-50 rounded-3xl flex items-center justify-center mb-8 mx-auto relative">
                    <LayoutDashboard size={48} className="text-gray-200" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-4xl font-black text-gray-900">404</span>
                    </div>
                </div>

                <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-4">
                    Page Not Found
                </h1>
                <p className="text-gray-500 font-medium max-w-sm mx-auto mb-10">
                    The administrative module you are looking for doesn't exist or has been moved to a different wing.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        to="/admin"
                        className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 flex items-center gap-3"
                    >
                        <LayoutDashboard size={18} />
                        Back to Dashboard
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="px-8 py-4 bg-white border border-gray-100 text-gray-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-50 transition-all flex items-center gap-3"
                    >
                        <ArrowLeft size={18} />
                        Previous Page
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminNotFound;
