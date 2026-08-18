import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const { user, token } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchWishlist = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const response = await api.get('/site/shopify/wishlist');
            if (response.data.success) {
                setWishlist(response.data.wishlist || []);
            }
        } catch (error) {
            console.error('Failed to fetch wishlist:', error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchWishlist();
        } else {
            setWishlist([]);
        }
    }, [token, fetchWishlist]);

    const toggleWishlist = async (productId) => {
        if (!token) return false;

        try {
            const response = await api.post('/site/shopify/wishlist/toggle', { productId });
            if (response.data.success) {
                setWishlist(response.data.wishlist);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to toggle wishlist:', error);
            return false;
        }
    };

    const isInWishlist = (productId) => {
        return wishlist.includes(String(productId));
    };

    return (
        <WishlistContext.Provider value={{ wishlist, loading, toggleWishlist, isInWishlist, refreshWishlist: fetchWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
};
