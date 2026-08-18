import React, { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import CartDrawer from './CartDrawer';
import WhatsApp from '../../pages/WhatsApp';
import ScrollToTopButton from '../../pages/ScrollToTopButton';

const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-green-900 border-t-transparent rounded-full animate-spin"></div>
    </div>
);

const MainLayout = () => {
    const location = useLocation();
    const isEmbed = new URLSearchParams(location.search).get('embed') === '1';
    return (
        <>
            {!isEmbed && <Nav />}
            {!isEmbed && <CartDrawer />}
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
                <Outlet key={location.pathname} />
            </Suspense>
            {!isEmbed && <WhatsApp />}
            {!isEmbed && <ScrollToTopButton />}
            {!isEmbed && <Footer />}
        </>
    );
};

export default MainLayout;
