// Authentication context - manages user session
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [availableUsers, setAvailableUsers] = useState([]);

    useEffect(() => {
        // Check for stored user on mount
        const storedUser = localStorage.getItem('taxLawTrackerUser');
        if (storedUser) {
            const userData = JSON.parse(storedUser);
            setUser(userData);
            api.setUserId(userData.id);
        }
        setLoading(false);
    }, []);

    const fetchAvailableUsers = async () => {
        try {
            const users = await api.getUsers();
            setAvailableUsers(users);
            return users;
        } catch (error) {
            console.error('Failed to fetch users:', error);
            return [];
        }
    };

    const login = async (userId, userType) => {
        try {
            const response = await api.login(userId, userType);
            const userData = response.user;

            setUser(userData);
            api.setUserId(userData.id);
            localStorage.setItem('taxLawTrackerUser', JSON.stringify(userData));

            return { success: true };
        } catch (error) {
            console.error('Login failed:', error);
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        try {
            await api.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            api.setUserId(null);
            localStorage.removeItem('taxLawTrackerUser');
        }
    };

    const value = {
        user,
        loading,
        availableUsers,
        isAuthenticated: !!user,
        isPrivileged: user?.isPrivileged || false,
        login,
        logout,
        fetchAvailableUsers
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
