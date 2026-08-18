import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingBag,
    Users,
    LogOut,
    Menu,
    ChevronDown,
    Send,
    Search,
    BookOpen,
    Bell,
    ArrowLeftRight,
    ChevronRight,
    ChevronsUpDown,
    PenTool,
    School,
    PencilLine,
    MessageSquare,
    LayoutGrid,
    Newspaper,
    Calendar,     
    UserCheck,    
    Clock,
    Heart,
    ReceiptIndianRupee ,
    FileText       ,
    Activity,
    Users2,
    Package,
    Image,
    CalendarCheck,
    ChefHat,
    MapPin,
    ShieldCheck,
    CreditCard ,
    Shield 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { hasPermission } from '../../utils/permissions';

const SidebarItem = ({ item, isSidebarOpen, location, isOpen, toggleOpen }) => {
    const hasSubMenu = item.subMenu && item.subMenu.length > 0;
    const isActive = location.pathname === item.path || (hasSubMenu && item.subMenu.some(sub => location.pathname === sub.path));

    return (
        <div className="mb-1">
            {hasSubMenu ? (
                <button
                    onClick={toggleOpen}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
                        ? 'text-gray-900'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <item.icon size={20} className={`${isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={isActive ? 2 : 1.5} />
                        <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
                            {item.label}
                        </span>
                    </div>
                    {isSidebarOpen && (
                        <ChevronDown
                            size={14}
                            className={`transition-transform duration-300 text-gray-400 ${isOpen ? 'rotate-180' : ''}`}
                        />
                    )}
                </button>
            ) : (
                <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${location.pathname === item.path
                        ? 'bg-gray-50 text-gray-900'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                >
                    <item.icon size={20} className={`${location.pathname === item.path ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={location.pathname === item.path ? 2 : 1.5} />
                    <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
                        {item.label}
                    </span>
                </Link>
            )}

            <AnimatePresence>
                {hasSubMenu && isOpen && isSidebarOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="overflow-hidden ml-9 space-y-1 mt-1"
                    >
                        {item.subMenu.map((sub, idx) => (
                            <Link
                                key={idx}
                                to={sub.path}
                                className={`block py-2 text-[13px] font-medium transition-colors ${location.pathname === sub.path
                                    ? 'text-gray-900'
                                    : 'text-gray-500 hover:text-gray-900'
                                    }`}
                            >
                                {sub.label}
                            </Link>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const UserPopover = ({ user, logout, navigate, onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 mb-2 w-[calc(100%-1.5rem)] ml-3 bg-white border border-gray-100 rounded-2xl shadow-2xl z-100 py-2 overflow-hidden"
        >
            <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600">
                    {user?.firstName?.[0]}
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-gray-900 truncate">{user?.firstName} {user?.lastName}</p>
                    <p className="text-[11px] text-gray-400 font-medium truncate">{user?.email}</p>
                </div>
            </div>
            <button
                onClick={() => { logout(); navigate('/'); }}
                className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-3 border-t border-gray-50"
            >
                <LogOut size={18} className="text-red-400" />
                Log out
            </button>
        </motion.div>
    );
};

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [openSubMenus, setOpenSubMenus] = useState({});
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const userMenuRef = useRef(null);

    const menuItems = [
        {
            group: 'Platform',
            items: [
                { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
                { icon: ShoppingBag, label: 'Orders', path: '/admin/orders', permission: 'products:view' },
                { icon: Package, label: 'Products', path: '/admin/products', permission: 'products:view' },
                {
                    icon: ShieldCheck,
                    label: 'Access Control',
                    path: '/admin/staff',
                    adminOnly: true,
                    subMenu: [
                        { label: 'Staff members', path: '/admin/staff' },
                        { label: 'Roles & Permissions', path: '/admin/roles' },
                        { label: 'Our Team', path: '/admin/Team' },
                    ]
                },
                { icon: Users, label: 'Customers', path: '/admin/customers', permission: 'customers:view' },
                {
                    icon: PencilLine,
                    label: 'Courses',
                    path: '/admin/courses',
                    permission: 'courses:view',
                    subMenu: [
                        { label: 'All Courses', path: '/admin/courses' },
                        { label: 'Course Enrollments', path: '/admin/enrollments?type=course' },
                        { label: 'Categories', path: '/admin/categories' },
                        { label: 'Video Library', path: '/admin/video-library' },
                        { label: 'PDF Library', path: '/admin/pdf-library' },
                        { label: 'E-Books', path: '/admin/ebooks' },
                        { label: 'Combo Offers', path: '/admin/combos' }
                    ]
                },
                {
                    icon: FileText,
                    label: 'Online Exams',
                    path: '/admin/exams',
                    permission: 'exams:view',
                    subMenu: [
                        { label: 'Exams', path: '/admin/exams' },
                        { label: 'Question', path: '/admin/question' },
                        { label: 'Result', path: '/admin/result' },
                        { label: 'Attempt Exam', path: '/admin/attemptExam' },
                    ]
                },
                {
                    icon: LayoutGrid,
                    label: 'Programs',
                    path: '/admin/programs',
                    permission: 'programs:view',
                    subMenu: [
                        { label: 'All Programs', path: '/admin/programs' },
                        { label: 'Program Enrollments', path: '/admin/enrollments?type=program' }
                    ]
                },
                { icon: CreditCard, label: 'Payments', path: '/admin/payments', permission: 'payments:view' },
                { icon: PenTool, label: 'Blogs', path: '/admin/blogs', permission: 'blogs:view' },
                {
                    icon: School,
                    label: 'Events',
                    path: '/admin/events',
                    permission: 'events:view',
                    subMenu: [
                        { label: 'All Events', path: '/admin/events' },
                        { label: 'Event Enrollments', path: '/admin/enrollments?type=event' }
                    ]
                },
                { icon: Clock, label: 'Workshop Details', path: '/admin/workshop-details', permission: 'events:view' },
                { icon: Users, label: 'Course Registrations', path: '/admin/session-registrations', permission: 'events:view' },
                { icon: Activity, label: 'Diseases', path: '/admin/diseases', permission: 'diseases:view' },
                { icon: UserCheck, label: 'Personal Sessions', path: '/admin/personal-sessions', permission: 'personal_sessions:view' },
                { icon: CalendarCheck, label: 'Appointments', path: '/admin/appointments', permission: 'personal_sessions:view' },
                { icon: Calendar, label: 'Availability Slots', path: '/admin/tutor-slots', permission: 'personal_sessions:view' },
                { icon: ChefHat, label: 'Recipes', path: '/admin/recipes', permission: 'recipes:view' },
                { icon: Image, label: 'Gallery', path: '/admin/gallery', permission: 'gallery:view' },
                { icon: MessageSquare, label: 'Reviews', path: '/admin/reviews', permission: 'reviews:view' },
                { icon: Send, label: 'Contacts', path: '/admin/contacts', permission: 'contacts:view' },
                { icon: MapPin, label: 'Locations', path: '/admin/locations', permission: 'locations:view' },
                { icon: Heart, label: 'Donations', path: '/admin/donations', permission: 'donations:view' },
                { icon: Newspaper, label: 'Newsletter', path: '/admin/newsletter', permission: 'newsletter:view' },
                {
                    icon: ReceiptIndianRupee,
                    label: 'GST Master',
                    path: '/admin/gst-master',
                    permission: 'gst_master:view'
                },
            ]
        },
    ];

    const filteredMenuItems = menuItems.map(group => ({
        ...group,
        items: group.items.filter(item => {
            if (user?.role === 'admin') return true;
            if (item.adminOnly) return false;
            // Always show Dashboard
            if (item.path === '/admin') return true;
            // Check specific permission
            if (item.permission) {
                return hasPermission(user, item.permission);
            }
            return true;
        })
    }));

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSubMenu = (label) => {
        setOpenSubMenus(prev => ({
            ...prev,
            [label]: !prev[label]
        }));
    };

    return (
        <div className="min-h-screen bg-[#F9FAFB] flex font-sans text-gray-900">
            {/* Sidebar */}
            <aside
                className={`sticky top-0 h-screen z-50 bg-white border-r border-gray-100 transition-all duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}
            >
                {/* Logo Section */}
                <div className="p-5 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-green-100">
                        <LayoutDashboard size={22} className="text-white" />
                    </div>
                    {isSidebarOpen && (
                        <div className="flex flex-col">
                            <span className="font-black text-lg tracking-tighter leading-none text-gray-900">Jivan Admin</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Core Platform</span>
                        </div>
                    )}
                </div>

                {/* Navigation Section */}
                <div className="flex-1 px-3 py-4 overflow-y-auto scrollbar-hide">
                    {filteredMenuItems.map((group, gIdx) => (
                        <div key={gIdx} className="mb-6">
                            {isSidebarOpen && (
                                <h3 className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                                    {group.group}
                                </h3>
                            )}
                            <div className="space-y-0.5">
                                {group.items.map((item, iIdx) => (
                                    <SidebarItem
                                        key={iIdx}
                                        item={item}
                                        isSidebarOpen={isSidebarOpen}
                                        location={location}
                                        isOpen={openSubMenus[item.label]}
                                        toggleOpen={() => toggleSubMenu(item.label)}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Profile Footer */}
                <div className="p-3 relative" ref={userMenuRef}>
                    <AnimatePresence>
                        {isUserMenuOpen && isSidebarOpen && (
                            <UserPopover
                                user={user}
                                logout={logout}
                                navigate={navigate}
                                onClose={() => setIsUserMenuOpen(false)}
                            />
                        )}
                    </AnimatePresence>

                    <button
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className={`w-full flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 hover:bg-white transition-all duration-200 group ${!isSidebarOpen && 'justify-center'}`}
                    >
                        <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center font-bold text-gray-600 text-sm shadow-sm group-hover:scale-105 transition-transform uppercase">
                            {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1 text-left overflow-hidden">
                                <p className="text-sm font-bold text-gray-900 truncate leading-tight">
                                    {user?.firstName} {user?.lastName}
                                </p>
                                <p className="text-[11px] text-gray-400 font-medium truncate">
                                    {user?.email}
                                </p>
                            </div>
                        )}
                        {isSidebarOpen && (
                            <ChevronsUpDown size={14} className="text-gray-400 group-hover:text-gray-900 transition-colors" />
                        )}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-40">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                            <span className="hover:text-gray-600 cursor-pointer">Admin</span>
                            <ChevronRight size={12} />
                            <span className="text-gray-900">{location.pathname.split('/').pop() || 'Dashboard'}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative mr-4 hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-100 rounded-xl outline-none text-sm w-64 transition-all"
                            />
                        </div>

                        <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                    </div>
                </header>

                {/* Dashboard View */}
                <main className="flex-1 p-8 overflow-y-auto">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;



// import React, { useState, useRef, useEffect } from 'react';
// import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
// import {
//     LayoutDashboard,
//     ShoppingBag,
//     Users,
//     LogOut,
//     Menu,
//     ChevronDown,
//     Send,
//     Search,
//     BookOpen,
//     Bell,
//     ArrowLeftRight,
//     ChevronRight,
//     ChevronsUpDown,
//     PenTool,
//     School,
//     PencilLine,
//     MessageSquare,
//     LayoutGrid,
//     Newspaper,
//     Calendar,     
//     UserCheck,    
//     Clock,
//     Heart,
//     ReceiptIndianRupee ,
//     FileText       ,
//     Activity,
//     Users2,
//     Package,
//     Image,
//     CalendarCheck,
//     ChefHat,
//     MapPin,
//     ShieldCheck,
//     CreditCard ,
//     Shield 
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';
// import { motion, AnimatePresence } from 'framer-motion';
// import { hasPermission } from '../../utils/permissions';

// const SidebarItem = ({ item, isSidebarOpen, location, isOpen, toggleOpen }) => {
//     const hasSubMenu = item.subMenu && item.subMenu.length > 0;
//     const isActive = location.pathname === item.path || (hasSubMenu && item.subMenu.some(sub => location.pathname === sub.path));

//     return (
//         <div className="mb-1">
//             {hasSubMenu ? (
//                 <button
//                     onClick={toggleOpen}
//                     className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
//                         ? 'text-gray-900'
//                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
//                         }`}
//                 >
//                     <div className="flex items-center gap-3">
//                         <item.icon size={20} className={`${isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={isActive ? 2 : 1.5} />
//                         <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
//                             {item.label}
//                         </span>
//                     </div>
//                     {isSidebarOpen && (
//                         <ChevronDown
//                             size={14}
//                             className={`transition-transform duration-300 text-gray-400 ${isOpen ? 'rotate-180' : ''}`}
//                         />
//                     )}
//                 </button>
//             ) : (
//                 <Link
//                     to={item.path}
//                     className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${location.pathname === item.path
//                         ? 'bg-gray-50 text-gray-900'
//                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
//                         }`}
//                 >
//                     <item.icon size={20} className={`${location.pathname === item.path ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={location.pathname === item.path ? 2 : 1.5} />
//                     <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
//                         {item.label}
//                     </span>
//                 </Link>
//             )}

//             <AnimatePresence>
//                 {hasSubMenu && isOpen && isSidebarOpen && (
//                     <motion.div
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 'auto', opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.2, ease: 'easeInOut' }}
//                         className="overflow-hidden ml-9 space-y-1 mt-1"
//                     >
//                         {item.subMenu.map((sub, idx) => (
//                             <Link
//                                 key={idx}
//                                 to={sub.path}
//                                 className={`block py-2 text-[13px] font-medium transition-colors ${location.pathname === sub.path
//                                     ? 'text-gray-900'
//                                     : 'text-gray-500 hover:text-gray-900'
//                                     }`}
//                             >
//                                 {sub.label}
//                             </Link>
//                         ))}
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// };

// const UserPopover = ({ user, logout, navigate, onClose }) => {
//     return (
//         <motion.div
//             initial={{ opacity: 0, y: 10, scale: 0.95 }}
//             animate={{ opacity: 1, y: 0, scale: 1 }}
//             exit={{ opacity: 0, y: 10, scale: 0.95 }}
//             className="absolute bottom-full left-0 mb-2 w-[calc(100%-1.5rem)] ml-3 bg-white border border-gray-100 rounded-2xl shadow-2xl z-100 py-2 overflow-hidden"
//         >
//             <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-3">
//                 <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600">
//                     {user?.firstName?.[0]}
//                 </div>
//                 <div className="flex-1 overflow-hidden">
//                     <p className="text-sm font-bold text-gray-900 truncate">{user?.firstName} {user?.lastName}</p>
//                     <p className="text-[11px] text-gray-400 font-medium truncate">{user?.email}</p>
//                 </div>
//             </div>
//             <button
//                 onClick={() => { logout(); navigate('/'); }}
//                 className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-3 border-t border-gray-50"
//             >
//                 <LogOut size={18} className="text-red-400" />
//                 Log out
//             </button>
//         </motion.div>
//     );
// };

// const AdminLayout = () => {
//     const [isSidebarOpen, setIsSidebarOpen] = useState(true);
//     const [openSubMenus, setOpenSubMenus] = useState({});
//     const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
//     const { user, logout } = useAuth();
//     const location = useLocation();
//     const navigate = useNavigate();
//     const userMenuRef = useRef(null);

//     const menuItems = [
//         {
//             group: 'Platform',
//             items: [
//                 { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
//                 { icon: ShoppingBag, label: 'Orders', path: '/admin/orders', permission: 'products:view' },
//                 { icon: Package, label: 'Products', path: '/admin/products', permission: 'products:view' },
//                 {
//                     icon: ShieldCheck,
//                     label: 'Access Control',
//                     path: '/admin/staff',
//                     adminOnly: true,
//                     subMenu: [
//                         { label: 'Staff members', path: '/admin/staff' },
//                         { label: 'Roles & Permissions', path: '/admin/roles' },
//                         { label: 'Our Team', path: '/admin/Team' },
//                     ]
//                 },
//                 { icon: Users, label: 'Customers', path: '/admin/customers', permission: 'customers:view' },
//                 {
//                     icon: PencilLine,
//                     label: 'Courses',
//                     path: '/admin/courses',
//                     permission: 'courses:view',
//                     subMenu: [
//                         { label: 'All Courses', path: '/admin/courses' },
//                         { label: 'Course Enrollments', path: '/admin/enrollments?type=course' },
//                         { label: 'Categories', path: '/admin/categories' },
//                         { label: 'Video Library', path: '/admin/video-library' },
//                         { label: 'PDF Library', path: '/admin/pdf-library' }
//                     ]
//                 },
//                 {
//                     icon: FileText,
//                     label: 'Online Exams',
//                     path: '/admin/exams',
//                     permission: 'exams:view',
//                     subMenu: [
//                         { label: 'Exams', path: '/admin/exams' },
//                         { label: 'Question', path: '/admin/question' },
//                         { label: 'Result', path: '/admin/result' },
//                         { label: 'Attempt Exam', path: '/admin/attemptExam' },
//                     ]
//                 },
//                 {
//                     icon: LayoutGrid,
//                     label: 'Programs',
//                     path: '/admin/programs',
//                     permission: 'programs:view',
//                     subMenu: [
//                         { label: 'All Programs', path: '/admin/programs' },
//                         { label: 'Program Enrollments', path: '/admin/enrollments?type=program' }
//                     ]
//                 },
//                 { icon: CreditCard, label: 'Payments', path: '/admin/payments', permission: 'payments:view' },
//                 { icon: PenTool, label: 'Blogs', path: '/admin/blogs', permission: 'blogs:view' },
//                 {
//                     icon: School,
//                     label: 'Events',
//                     path: '/admin/events',
//                     permission: 'events:view',
//                     subMenu: [
//                         { label: 'All Events', path: '/admin/events' },
//                         { label: 'Event Enrollments', path: '/admin/enrollments?type=event' }
//                     ]
//                 },
//                 { icon: Activity, label: 'Diseases', path: '/admin/diseases', permission: 'diseases:view' },
//                 { icon: UserCheck, label: 'Personal Sessions', path: '/admin/personal-sessions', permission: 'personal_sessions:view' },
//                 { icon: CalendarCheck, label: 'Appointments', path: '/admin/appointments', permission: 'personal_sessions:view' },
//                 { icon: Calendar, label: 'Availability Slots', path: '/admin/tutor-slots', permission: 'personal_sessions:view' },
//                 { icon: ChefHat, label: 'Recipes', path: '/admin/recipes', permission: 'recipes:view' },
//                 { icon: Image, label: 'Gallery', path: '/admin/gallery', permission: 'gallery:view' },
//                 { icon: MessageSquare, label: 'Reviews', path: '/admin/reviews', permission: 'reviews:view' },
//                 { icon: Send, label: 'Contacts', path: '/admin/contacts', permission: 'contacts:view' },
//                 { icon: MapPin, label: 'Locations', path: '/admin/locations', permission: 'locations:view' },
//                 { icon: Heart, label: 'Donations', path: '/admin/donations', permission: 'donations:view' },
//                 { icon: Newspaper, label: 'Newsletter', path: '/admin/newsletter', permission: 'newsletter:view' },
//                 {
//                     icon: ReceiptIndianRupee,
//                     label: 'GST Master',
//                     path: '/admin/gst-master',
//                     permission: 'gst_master:view'
//                 },
//             ]
//         },
//     ];

//     const filteredMenuItems = menuItems.map(group => ({
//         ...group,
//         items: group.items.filter(item => {
//             if (user?.role === 'admin') return true;
//             if (item.adminOnly) return false;
//             // Always show Dashboard
//             if (item.path === '/admin') return true;
//             // Check specific permission
//             if (item.permission) {
//                 return hasPermission(user, item.permission);
//             }
//             return true;
//         })
//     }));

//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
//                 setIsUserMenuOpen(false);
//             }
//         };
//         document.addEventListener('mousedown', handleClickOutside);
//         return () => document.removeEventListener('mousedown', handleClickOutside);
//     }, []);

//     const toggleSubMenu = (label) => {
//         setOpenSubMenus(prev => ({
//             ...prev,
//             [label]: !prev[label]
//         }));
//     };

//     return (
//         <div className="min-h-screen bg-[#F9FAFB] flex font-sans text-gray-900">
//             {/* Sidebar */}
//             <aside
//                 className={`sticky top-0 h-screen z-50 bg-white border-r border-gray-100 transition-all duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}
//             >
//                 {/* Logo Section */}
//                 <div className="p-5 flex items-center gap-3">
//                     <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-green-100">
//                         <LayoutDashboard size={22} className="text-white" />
//                     </div>
//                     {isSidebarOpen && (
//                         <div className="flex flex-col">
//                             <span className="font-black text-lg tracking-tighter leading-none text-gray-900">Jivan Admin</span>
//                             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Core Platform</span>
//                         </div>
//                     )}
//                 </div>

//                 {/* Navigation Section */}
//                 <div className="flex-1 px-3 py-4 overflow-y-auto scrollbar-hide">
//                     {filteredMenuItems.map((group, gIdx) => (
//                         <div key={gIdx} className="mb-6">
//                             {isSidebarOpen && (
//                                 <h3 className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
//                                     {group.group}
//                                 </h3>
//                             )}
//                             <div className="space-y-0.5">
//                                 {group.items.map((item, iIdx) => (
//                                     <SidebarItem
//                                         key={iIdx}
//                                         item={item}
//                                         isSidebarOpen={isSidebarOpen}
//                                         location={location}
//                                         isOpen={openSubMenus[item.label]}
//                                         toggleOpen={() => toggleSubMenu(item.label)}
//                                     />
//                                 ))}
//                             </div>
//                         </div>
//                     ))}
//                 </div>

//                 {/* Profile Footer */}
//                 <div className="p-3 relative" ref={userMenuRef}>
//                     <AnimatePresence>
//                         {isUserMenuOpen && isSidebarOpen && (
//                             <UserPopover
//                                 user={user}
//                                 logout={logout}
//                                 navigate={navigate}
//                                 onClose={() => setIsUserMenuOpen(false)}
//                             />
//                         )}
//                     </AnimatePresence>

//                     <button
//                         onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
//                         className={`w-full flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 hover:bg-white transition-all duration-200 group ${!isSidebarOpen && 'justify-center'}`}
//                     >
//                         <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center font-bold text-gray-600 text-sm shadow-sm group-hover:scale-105 transition-transform uppercase">
//                             {user?.firstName?.[0]}{user?.lastName?.[0]}
//                         </div>
//                         {isSidebarOpen && (
//                             <div className="flex-1 text-left overflow-hidden">
//                                 <p className="text-sm font-bold text-gray-900 truncate leading-tight">
//                                     {user?.firstName} {user?.lastName}
//                                 </p>
//                                 <p className="text-[11px] text-gray-400 font-medium truncate">
//                                     {user?.email}
//                                 </p>
//                             </div>
//                         )}
//                         {isSidebarOpen && (
//                             <ChevronsUpDown size={14} className="text-gray-400 group-hover:text-gray-900 transition-colors" />
//                         )}
//                     </button>
//                 </div>
//             </aside>

//             {/* Main Content */}
//             <div className="flex-1 flex flex-col min-w-0">
//                 {/* Header */}
//                 <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-40">
//                     <div className="flex items-center gap-4">
//                         <button
//                             onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//                             className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all"
//                         >
//                             <Menu size={20} />
//                         </button>

//                         <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
//                             <span className="hover:text-gray-600 cursor-pointer">Admin</span>
//                             <ChevronRight size={12} />
//                             <span className="text-gray-900">{location.pathname.split('/').pop() || 'Dashboard'}</span>
//                         </div>
//                     </div>

//                     <div className="flex items-center gap-2">
//                         <div className="relative mr-4 hidden md:block">
//                             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
//                             <input
//                                 type="text"
//                                 placeholder="Search..."
//                                 className="pl-10 pr-4 py-2 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-100 rounded-xl outline-none text-sm w-64 transition-all"
//                             />
//                         </div>

//                         <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg relative">
//                             <Bell size={20} />
//                             <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
//                         </button>
//                     </div>
//                 </header>

//                 {/* Dashboard View */}
//                 <main className="flex-1 p-8 overflow-y-auto">
//                     <div className="max-w-7xl mx-auto">
//                         <Outlet />
//                     </div>
//                 </main>
//             </div>
//         </div>
//     );
// };

// export default AdminLayout;











// // import React, { useState, useRef, useEffect } from 'react';
// // import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
// // import {
// //     LayoutDashboard,
// //     ShoppingBag,
// //     Users,
// //     LogOut,
// //     Menu,
// //     ChevronDown,
// //     Send,
// //     Search,
// //     BookOpen,
// //     Bell,
// //     ArrowLeftRight,
// //     ChevronRight,
// //     ChevronsUpDown,
// //     PenTool,
// //     School,
// //     PencilLine,
// //     MessageSquare,
// //     LayoutGrid,
// //     Newspaper,
// //     Calendar,     
// //     UserCheck,    
// //     Clock,
// //     Heart,
// //     ReceiptIndianRupee ,
// //     FileText       ,
// //     Activity,
// //     Users2,
// //     Package,
// //     Image,
// //     CalendarCheck,
// //     ChefHat,
// //     MapPin,
// //     ShieldCheck,
// //     CreditCard ,
// //     Shield 
// // } from 'lucide-react';
// // import { useAuth } from '../../context/AuthContext';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import { hasPermission } from '../../utils/permissions';

// // const SidebarItem = ({ item, isSidebarOpen, location, isOpen, toggleOpen }) => {
// //     const hasSubMenu = item.subMenu && item.subMenu.length > 0;
// //     const isActive = location.pathname === item.path || (hasSubMenu && item.subMenu.some(sub => location.pathname === sub.path));

// //     return (
// //         <div className="mb-1">
// //             {hasSubMenu ? (
// //                 <button
// //                     onClick={toggleOpen}
// //                     className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
// //                         ? 'text-gray-900'
// //                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
// //                         }`}
// //                 >
// //                     <div className="flex items-center gap-3">
// //                         <item.icon size={20} className={`${isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={isActive ? 2 : 1.5} />
// //                         <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
// //                             {item.label}
// //                         </span>
// //                     </div>
// //                     {isSidebarOpen && (
// //                         <ChevronDown
// //                             size={14}
// //                             className={`transition-transform duration-300 text-gray-400 ${isOpen ? 'rotate-180' : ''}`}
// //                         />
// //                     )}
// //                 </button>
// //             ) : (
// //                 <Link
// //                     to={item.path}
// //                     className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${location.pathname === item.path
// //                         ? 'bg-gray-50 text-gray-900'
// //                         : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
// //                         }`}
// //                 >
// //                     <item.icon size={20} className={`${location.pathname === item.path ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-900'} transition-colors`} strokeWidth={location.pathname === item.path ? 2 : 1.5} />
// //                     <span className={`font-semibold text-[14px] transition-all duration-300 whitespace-nowrap ${!isSidebarOpen ? 'lg:opacity-0 lg:w-0' : 'opacity-100'}`}>
// //                         {item.label}
// //                     </span>
// //                 </Link>
// //             )}

// //             <AnimatePresence>
// //                 {hasSubMenu && isOpen && isSidebarOpen && (
// //                     <motion.div
// //                         initial={{ height: 0, opacity: 0 }}
// //                         animate={{ height: 'auto', opacity: 1 }}
// //                         exit={{ height: 0, opacity: 0 }}
// //                         transition={{ duration: 0.2, ease: 'easeInOut' }}
// //                         className="overflow-hidden ml-9 space-y-1 mt-1"
// //                     >
// //                         {item.subMenu.map((sub, idx) => (
// //                             <Link
// //                                 key={idx}
// //                                 to={sub.path}
// //                                 className={`block py-2 text-[13px] font-medium transition-colors ${location.pathname === sub.path
// //                                     ? 'text-gray-900'
// //                                     : 'text-gray-500 hover:text-gray-900'
// //                                     }`}
// //                             >
// //                                 {sub.label}
// //                             </Link>
// //                         ))}
// //                     </motion.div>
// //                 )}
// //             </AnimatePresence>
// //         </div>
// //     );
// // };

// // const UserPopover = ({ user, logout, navigate, onClose }) => {
// //     return (
// //         <motion.div
// //             initial={{ opacity: 0, y: 10, scale: 0.95 }}
// //             animate={{ opacity: 1, y: 0, scale: 1 }}
// //             exit={{ opacity: 0, y: 10, scale: 0.95 }}
// //             className="absolute bottom-full left-0 mb-2 w-[calc(100%-1.5rem)] ml-3 bg-white border border-gray-100 rounded-2xl shadow-2xl z-100 py-2 overflow-hidden"
// //         >
// //             <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-3">
// //                 <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600">
// //                     {user?.firstName?.[0]}
// //                 </div>
// //                 <div className="flex-1 overflow-hidden">
// //                     <p className="text-sm font-bold text-gray-900 truncate">{user?.firstName} {user?.lastName}</p>
// //                     <p className="text-[11px] text-gray-400 font-medium truncate">{user?.email}</p>
// //                 </div>
// //             </div>
// //             <button
// //                 onClick={() => { logout(); navigate('/'); }}
// //                 className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-3 border-t border-gray-50"
// //             >
// //                 <LogOut size={18} className="text-red-400" />
// //                 Log out
// //             </button>
// //         </motion.div>
// //     );
// // };

// // const AdminLayout = () => {
// //     const [isSidebarOpen, setIsSidebarOpen] = useState(true);
// //     const [openSubMenus, setOpenSubMenus] = useState({});
// //     const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
// //     const { user, logout } = useAuth();
// //     const location = useLocation();
// //     const navigate = useNavigate();
// //     const userMenuRef = useRef(null);

// //     const menuItems = [
// //         {
// //             group: 'Platform',
// //             items: [
// //                 { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
// //                 {
// //                     icon: ShieldCheck,
// //                     label: 'Access Control',
// //                     path: '/admin/staff',
// //                     adminOnly: true,
// //                     subMenu: [
// //                         { label: 'Staff members', path: '/admin/staff' },
// //                         { label: 'Roles & Permissions', path: '/admin/roles' },
// //                         { label: 'Our Team', path: '/admin/Team' },
// //                     ]
// //                 },
// //                 { icon: Users, label: 'Customers', path: '/admin/customers', permission: 'customers:view' },
// //                 {
// //                     icon: PencilLine,
// //                     label: 'Courses',
// //                     path: '/admin/courses',
// //                     permission: 'courses:view',
// //                     subMenu: [
// //                         { label: 'All Courses', path: '/admin/courses' },
// //                         { label: 'Course Enrollments', path: '/admin/enrollments?type=course' },
// //                         { label: 'Categories', path: '/admin/categories' },
// //                         { label: 'Video Library', path: '/admin/video-library' },
// //                         { label: 'PDF Library', path: '/admin/pdf-library' }
// //                     ]
// //                 },
// //                 {
// //                     icon: FileText,
// //                     label: 'Online Exams',
// //                     path: '/admin/exams',
// //                     permission: 'exams:view',
// //                     subMenu: [
// //                         { label: 'Exams', path: '/admin/exams' },
// //                         { label: 'Question', path: '/admin/question' },
// //                         { label: 'Result', path: '/admin/result' },
// //                         { label: 'Attempt Exam', path: '/admin/attemptExam' },
// //                     ]
// //                 },
// //                 {
// //                     icon: ShoppingBag,
// //                     label: 'Programs',
// //                     path: '/admin/programs',
// //                     permission: 'programs:view',
// //                     subMenu: [
// //                         { label: 'All Programs', path: '/admin/programs' },
// //                         { label: 'Program Enrollments', path: '/admin/enrollments?type=program' }
// //                     ]
// //                 },
// //                 { icon: CreditCard, label: 'Payments', path: '/admin/payments', permission: 'payments:view' },
// //                 { icon: PenTool, label: 'Blogs', path: '/admin/blogs', permission: 'blogs:view' },
// //                 {
// //                     icon: School,
// //                     label: 'Events',
// //                     path: '/admin/events',
// //                     permission: 'events:view',
// //                     subMenu: [
// //                         { label: 'All Events', path: '/admin/events' },
// //                         { label: 'Event Enrollments', path: '/admin/enrollments?type=event' }
// //                     ]
// //                 },
// //                 { icon: Activity, label: 'Diseases', path: '/admin/diseases', permission: 'diseases:view' },
// //                 { icon: UserCheck, label: 'Personal Sessions', path: '/admin/personal-sessions', permission: 'personal_sessions:view' },
// //                 { icon: CalendarCheck, label: 'Appointments', path: '/admin/appointments', permission: 'personal_sessions:view' },
// //                 { icon: Calendar, label: 'Availability Slots', path: '/admin/tutor-slots', permission: 'personal_sessions:view' },
// //                 { icon: ChefHat, label: 'Recipes', path: '/admin/recipes', permission: 'recipes:view' },
// //                 { icon: Image, label: 'Gallery', path: '/admin/gallery', permission: 'gallery:view' },
// //                 { icon: MessageSquare, label: 'Reviews', path: '/admin/reviews', permission: 'reviews:view' },
// //                 { icon: Send, label: 'Contacts', path: '/admin/contacts', permission: 'contacts:view' },
// //                 { icon: MapPin, label: 'Locations', path: '/admin/locations', permission: 'locations:view' },
// //                 { icon: Heart, label: 'Donations', path: '/admin/donations', permission: 'donations:view' },
// //                 { icon: Newspaper, label: 'Newsletter', path: '/admin/newsletter', permission: 'newsletter:view' },
// //                 {
// //                     icon: ReceiptIndianRupee,
// //                     label: 'GST Master',
// //                     path: '/admin/gst-master',
// //                     permission: 'gst_master:view'
// //                 },
// //             ]
// //         },
// //     ];

// //     const filteredMenuItems = menuItems.map(group => ({
// //         ...group,
// //         items: group.items.filter(item => {
// //             if (user?.role === 'admin') return true;
// //             if (item.adminOnly) return false;
// //             // Always show Dashboard
// //             if (item.path === '/admin') return true;
// //             // Check specific permission
// //             if (item.permission) {
// //                 return hasPermission(user, item.permission);
// //             }
// //             return true;
// //         })
// //     }));

// //     useEffect(() => {
// //         const handleClickOutside = (event) => {
// //             if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
// //                 setIsUserMenuOpen(false);
// //             }
// //         };
// //         document.addEventListener('mousedown', handleClickOutside);
// //         return () => document.removeEventListener('mousedown', handleClickOutside);
// //     }, []);

// //     const toggleSubMenu = (label) => {
// //         setOpenSubMenus(prev => ({
// //             ...prev,
// //             [label]: !prev[label]
// //         }));
// //     };

// //     return (
// //         <div className="min-h-screen bg-[#F9FAFB] flex font-sans text-gray-900">
// //             {/* Sidebar */}
// //             <aside
// //                 className={`sticky top-0 h-screen z-50 bg-white border-r border-gray-100 transition-all duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}
// //             >
// //                 {/* Logo Section */}
// //                 <div className="p-5 flex items-center gap-3">
// //                     <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-green-100">
// //                         <LayoutDashboard size={22} className="text-white" />
// //                     </div>
// //                     {isSidebarOpen && (
// //                         <div className="flex flex-col">
// //                             <span className="font-black text-lg tracking-tighter leading-none text-gray-900">Jivan Admin</span>
// //                             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Core Platform</span>
// //                         </div>
// //                     )}
// //                 </div>

// //                 {/* Navigation Section */}
// //                 <div className="flex-1 px-3 py-4 overflow-y-auto scrollbar-hide">
// //                     {filteredMenuItems.map((group, gIdx) => (
// //                         <div key={gIdx} className="mb-6">
// //                             {isSidebarOpen && (
// //                                 <h3 className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
// //                                     {group.group}
// //                                 </h3>
// //                             )}
// //                             <div className="space-y-0.5">
// //                                 {group.items.map((item, iIdx) => (
// //                                     <SidebarItem
// //                                         key={iIdx}
// //                                         item={item}
// //                                         isSidebarOpen={isSidebarOpen}
// //                                         location={location}
// //                                         isOpen={openSubMenus[item.label]}
// //                                         toggleOpen={() => toggleSubMenu(item.label)}
// //                                     />
// //                                 ))}
// //                             </div>
// //                         </div>
// //                     ))}
// //                 </div>

// //                 {/* Profile Footer */}
// //                 <div className="p-3 relative" ref={userMenuRef}>
// //                     <AnimatePresence>
// //                         {isUserMenuOpen && isSidebarOpen && (
// //                             <UserPopover
// //                                 user={user}
// //                                 logout={logout}
// //                                 navigate={navigate}
// //                                 onClose={() => setIsUserMenuOpen(false)}
// //                             />
// //                         )}
// //                     </AnimatePresence>

// //                     <button
// //                         onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
// //                         className={`w-full flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 hover:bg-white transition-all duration-200 group ${!isSidebarOpen && 'justify-center'}`}
// //                     >
// //                         <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center font-bold text-gray-600 text-sm shadow-sm group-hover:scale-105 transition-transform uppercase">
// //                             {user?.firstName?.[0]}{user?.lastName?.[0]}
// //                         </div>
// //                         {isSidebarOpen && (
// //                             <div className="flex-1 text-left overflow-hidden">
// //                                 <p className="text-sm font-bold text-gray-900 truncate leading-tight">
// //                                     {user?.firstName} {user?.lastName}
// //                                 </p>
// //                                 <p className="text-[11px] text-gray-400 font-medium truncate">
// //                                     {user?.email}
// //                                 </p>
// //                             </div>
// //                         )}
// //                         {isSidebarOpen && (
// //                             <ChevronsUpDown size={14} className="text-gray-400 group-hover:text-gray-900 transition-colors" />
// //                         )}
// //                     </button>
// //                 </div>
// //             </aside>

// //             {/* Main Content */}
// //             <div className="flex-1 flex flex-col min-w-0">
// //                 {/* Header */}
// //                 <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-40">
// //                     <div className="flex items-center gap-4">
// //                         <button
// //                             onClick={() => setIsSidebarOpen(!isSidebarOpen)}
// //                             className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all"
// //                         >
// //                             <Menu size={20} />
// //                         </button>

// //                         <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
// //                             <span className="hover:text-gray-600 cursor-pointer">Admin</span>
// //                             <ChevronRight size={12} />
// //                             <span className="text-gray-900">{location.pathname.split('/').pop() || 'Dashboard'}</span>
// //                         </div>
// //                     </div>

// //                     <div className="flex items-center gap-2">
// //                         <div className="relative mr-4 hidden md:block">
// //                             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
// //                             <input
// //                                 type="text"
// //                                 placeholder="Search..."
// //                                 className="pl-10 pr-4 py-2 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-100 rounded-xl outline-none text-sm w-64 transition-all"
// //                             />
// //                         </div>

// //                         <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-lg relative">
// //                             <Bell size={20} />
// //                             <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
// //                         </button>
// //                     </div>
// //                 </header>

// //                 {/* Dashboard View */}
// //                 <main className="flex-1 p-8 overflow-y-auto">
// //                     <div className="max-w-7xl mx-auto">
// //                         <Outlet />
// //                     </div>
// //                 </main>
// //             </div>
// //         </div>
// //     );
// // };

// // export default AdminLayout;
