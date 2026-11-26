import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    getAccessToken,
    clearTokens,
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] =
        useState(() => Boolean(getAccessToken()));

    const [isLoading, setIsLoading] =
        useState(true);

    useEffect(() => {
        const token = getAccessToken();

        setIsAuthenticated(Boolean(token));
        setIsLoading(false);
    }, []);

    function loginSuccess() {
        setIsAuthenticated(true);
    }

    function logoutUser() {
        clearTokens();
        setIsAuthenticated(false);
    }

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                isLoading,
                loginSuccess,
                logoutUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}