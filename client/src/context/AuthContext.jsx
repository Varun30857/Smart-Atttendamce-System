import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

import { API_BASE_URL } from '../config';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            setUser(JSON.parse(userInfo));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
            setUser(data);
            localStorage.setItem('userInfo', JSON.stringify(data));
            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message
                ? error.response.data.message
                : 'Login failed - Server unreachable?';
            return { success: false, error: errorMessage };
        }
    };

    const register = async (userData) => {
        try {
            const { data } = await axios.post(`${API_BASE_URL}/auth/register`, userData);
            setUser(data);
            localStorage.setItem('userInfo', JSON.stringify(data));
            return { success: true };
        } catch (error) {
            const errorMessage = error.response?.data?.message
                ? error.response.data.message
                : 'Registration failed - Server unreachable?';
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
