import { useEffect, useState } from "react";

import Layout from "./components/Layout/Layout";
import Auth from "./pages/Auth/auth";
import Dashboard from "./pages/Dashboard/Dashboard";
import Tasks from "./pages/Tasks/Tasks";
import Profile from "./pages/Profile/Profile";
import Settings from "./pages/Settings/Settings";
import Feedback from "./pages/Feedback/Feedback";
import Thanks from "./pages/Thanks/Thanks";
import Meditation from "./pages/Meditation/Meditation";

import { useAuth } from "./context/AuthContext";

function App() {
    const {
        isAuthenticated,
        isLoading,
    } = useAuth();

    const [currentPage, setCurrentPage] =
        useState(() => {
            return (
                localStorage.getItem("currentPage") ||
                "dashboard"
            );
        });

    // Apply the saved theme globally.
    useEffect(() => {
        const themeEnabled =
            localStorage.getItem("themeEnabled") !== "false";

        const savedTheme =
            localStorage.getItem("theme") || "light";

        document.documentElement.dataset.theme =
            themeEnabled ? savedTheme : "light";
    }, []);

    function navigateTo(page) {
        setCurrentPage(page);

        localStorage.setItem(
            "currentPage",
            page
        );
    }

    if (isLoading) {
        return null;
    }

    if (!isAuthenticated) {
        return (
            <Auth
                onNavigate={navigateTo}
            />
        );
    }

    function renderPage() {
        switch (currentPage) {
            case "tasks":
                return <Tasks />;

            case "profile":
                return <Profile />;

            case "settings":
                return <Settings />;

            case "feedback":
                return <Feedback />;

            case "thanks":
                return (
                    <Thanks
                        onNavigate={navigateTo}
                    />
                );

            case "meditation":
                return <Meditation />;

            case "dashboard":
            default:
                return (
                    <Dashboard
                        onNavigate={navigateTo}
                    />
                );
        }
    }

    return (
        <Layout
            currentPage={currentPage}
            onNavigate={navigateTo}
        >
            {renderPage()}
        </Layout>
    );
}

export default App;