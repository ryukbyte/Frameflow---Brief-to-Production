import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, logoutUser } from "../services/authService";

const AuthContext = createContext();

const getSavedUser = () => {
    try {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getSavedUser);

    useEffect(() => {
        const handleUnauthorized = () => setUser(null);

        const handleStorage = (event) => {
            if (event.key === "user" && !event.newValue) {
                setUser(null);
            }
        };

        window.addEventListener("auth:unauthorized", handleUnauthorized);
        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("auth:unauthorized", handleUnauthorized);
            window.removeEventListener("storage", handleStorage);
        };
    }, []);

    const login = async (email, password) => {
        const data = await loginUser(email, password);
        setUser(data.user);
        return data;
    };

    const logout = () => {
        logoutUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
