import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (savedToken && savedUser) {
            try {
                setToken(savedToken);
                setUser(JSON.parse(savedUser));
            } catch (err) {
                logout();
            }
        }
        setLoading(false);
    }, []);

    const register = async (username, name, email, password) => {
        const response = await authAPI.register({ username, name, email, password });
        return response.data;
    };

    const login = async (username, password) => {
        const response = await authAPI.login({ username, password });
        const { token: newToken, user: userData } = response.data;
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    // ============================================
    // NEW: Refresh user data from backend
    // ============================================
    const refreshUser = async () => {
        try {
            const response = await authAPI.getProfile();
            if (response.data.success) {
                const userData = response.data.user;
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                return userData;
            }
        } catch (error) {
            console.error('Failed to refresh user:', error);
        }
        return null;
    };

    // ============================================
    // NEW: Update user profile (name, email)
    // ============================================
    const updateProfile = async (data) => {
        try {
            const response = await authAPI.updateProfile(data);
            if (response.data.success) {
                const updatedUser = response.data.user;
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                return response.data;
            }
            return response.data;
        } catch (error) {
            throw error;
        }
    };

    // ============================================
    // NEW: Change password
    // ============================================
    const changePassword = async (data) => {
        try {
            const response = await authAPI.changePassword(data);
            return response.data;
        } catch (error) {
            throw error;
        }
    };

    const isAuthenticated = !!token && !!user;
    const isAdmin = user?.role === 'admin';

    const value = {
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        refreshUser,     // ← NEW
        updateProfile,   // ← NEW
        changePassword,  // ← NEW
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;