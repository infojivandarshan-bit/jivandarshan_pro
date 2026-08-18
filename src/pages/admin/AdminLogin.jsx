import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Loader, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const data = await login(email, password);
            if (data.data.role === 'admin' || data.data.role === 'editor') {
                navigate('/admin');
            } else {
                setError('Access denied. Admin privileges required.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-green-900 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Abstract Background Shapes */}
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-white rounded-full blur-3xl opacity-20"></div>
                <div className="absolute bottom-1/4 -left-24 w-72 h-72 bg-green-400 rounded-full blur-3xl opacity-10"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden relative z-10"
            >
                <div className="p-10 md:p-12">
                    <div className="flex flex-col items-center mb-10">
                        <div className="w-16 h-16 bg-green-900 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-green-900/20">
                            <Lock className="text-white" size={32} />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Admin Portal</h1>
                        <p className="text-gray-500 font-bold text-xs mt-2 uppercase tracking-widest">Authorized Access Only</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-bold rounded-r-xl">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@jivanDarshan.com"
                                    className="w-full pl-14 pr-6 py-4 bg-gray-50 border-2 border-transparent focus:border-green-900 rounded-2xl outline-none transition-all font-bold text-gray-700 placeholder:text-gray-300"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Security Key</label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-14 pr-14 py-4 bg-gray-50 border-2 border-transparent focus:border-green-900 rounded-2xl outline-none transition-all font-bold text-gray-700 placeholder:text-gray-300"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-900 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-green-800 transition-all shadow-xl shadow-green-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
                        >
                            {loading ? (
                                <Loader className="animate-spin" size={20} />
                            ) : (
                                <>
                                    <span>Authenticate</span>
                                    <Activity size={18} />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="bg-gray-50 p-6 text-center border-t border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                        System Security © {new Date().getFullYear()} Jivan Darshan
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLogin;
