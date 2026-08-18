import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, Heart, Calendar, Mail, LogOut, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        {t('auth.profile.please_login')}
                    </h2>
                </div>
            </div>
        );
    }

    const menuItems = [
        {
            icon: ShoppingBag,
            label: t('auth.profile.my_orders'),
            desc: t('auth.profile.orders_desc'),           // ← fixed key name (was my_orders_desc)
            path: '/orders'
        },
        {
            icon: Heart,
            label: t('auth.profile.my_wishlist'),
            desc: t('auth.profile.wishlist_desc'),         // ← fixed key name
            path: '/wishlist'
        },
        {
            icon: Calendar,
            label: t('auth.profile.my_enrollments'),
            desc: t('auth.profile.enrollments_desc'),      // ← fixed key name
            path: '/my-enrollments'
        },
    ];

    // Profile.jsx ની ટોપ પર ઉમેરો (import પછી)

const formatAccountSinceDate = (dateString, lang) => {
  if (!dateString) {
    return new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }

  const date = new Date(dateString);
  const year = date.getFullYear();

  // Manual month mapping (most reliable for Gujarati & Hindi)
  const months = {
    en: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ],
    hi: [
      "जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून",
      "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"
    ],
    gu: [
      "જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન",
      "જુલાઈ", "ઓગસ્ટ", "સપ્ટેમ્બર", "ઑક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"
    ]
  };

  const selectedMonths = months[lang] || months.en;
  const monthIndex = date.getMonth(); // 0 to 11

  return `${selectedMonths[monthIndex]} ${year}`;
};
    return (
        <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-6">
            <div className="max-w-4xl mx-auto">
                {/* Header Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-900 rounded-[3rem] p-8 md:p-12 mb-10 text-white relative overflow-hidden shadow-2xl shadow-green-900/20"
                >
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        <div className="w-24 h-24 md:w-32 md:h-32 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border-4 border-white/20 shadow-xl">
                            <span className="text-4xl md:text-5xl font-bold">
                                {user.firstName?.[0] || ''}{user.lastName?.[0] || ''}
                            </span>
                        </div>
                        <div className="text-center md:text-left">
                            <h1 className="text-3xl md:text-5xl font-bold mb-2">
                                {user.firstName} {user.lastName}
                            </h1>
                            <div className="flex items-center gap-2 text-green-300 font-medium">
                                <Mail size={18} />
                                <span>{user.email}</span>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="md:ml-auto flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-bold transition-all border border-white/20"
                        >
                            <LogOut size={20} />
                            {t('auth.profile.logout')}          {/* ← Fixed here */}
                        </button>
                    </div>

                    {/* Background circles remain unchanged */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                </motion.div>

                {/* Menu Items Grid */}
                <div className="grid md:grid-cols-2 gap-4">
                    {menuItems.map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={() => item.path && navigate(item.path)}
                            className="bg-white p-6 rounded-4xl border border-gray-100 hover:shadow-xl transition-all group cursor-pointer flex items-center gap-6"
                        >
                            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-green-900 group-hover:bg-green-900 group-hover:text-white transition-colors shadow-sm">
                                <item.icon size={28} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-1">{item.label}</h3>
                                <p className="text-gray-500 text-sm">{item.desc}</p>
                            </div>
                            <ChevronRight
                                size={20}
                                className="text-gray-300 group-hover:text-green-900 group-hover:translate-x-1 transition-all"
                            />
                        </motion.div>
                    ))}
                </div>

                {/* Stats Area */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 p-8 bg-green-50 rounded-[2.5rem] border border-green-100/50 flex flex-wrap justify-around gap-8 text-center"
                >
                    <div>
                        <p className="text-[10px] font-bold tracking-widest text-green-900 uppercase mb-2">
                            {t('auth.profile.account_since')}
                        </p>
                        <p className="text-2xl font-bold text-gray-800">
                            {formatAccountSinceDate(user.createdAt, language)}
                        </p>
                    </div>
                    <div className="w-px h-12 bg-green-200 hidden md:block" />
                    <div>
                        <p className="text-[10px] font-bold tracking-widest text-green-900 uppercase mb-2">
                            {t('auth.profile.member_role')}
                        </p>
                        <p className="text-2xl font-bold text-gray-800 capitalize">
                            {user.role ? t(`auth.profile.roles.${user.role.toLowerCase()}`) : t('auth.profile.default_role')}
                        </p>
                    </div>
                    <div className="w-px h-12 bg-green-200 hidden md:block" />
                    <div>
                        <p className="text-[10px] font-bold tracking-widest text-green-900 uppercase mb-2">
                            {t('auth.profile.verified_status')}
                        </p>
                        <p className="text-2xl font-bold text-green-700">
                            {t('auth.profile.verified_level')}
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Profile;