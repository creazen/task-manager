
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getProfile } from "../../api/profile";
import "./sidebar.css";

function Sidebar({
    isOpen,
    onClose,
    currentPage,
    onNavigate,
}) {
    const { logoutUser } = useAuth();

    const [user, setUser] = useState(null);

    useEffect(() => {
        let active = true;

        async function loadUserProfile() {
            try {
                const data = await getProfile();

                if (active) {
                    setUser(data);
                }
            } catch (error) {
                console.error(
                    "Failed to load user profile:",
                    error
                );
            }
        }

        loadUserProfile();

        return () => {
            active = false;
        };
    }, []);

    function handleNavigate(page) {
        onNavigate(page);
        onClose();
    }

    function handleLogout() {
        logoutUser();
        onClose();
    }

    const username = user?.username || "";
    const avatarUrl = user?.avatar || "";

    return (
        <aside
            className={`sidebar ${
                isOpen ? "sidebar-open" : ""
            }`}
        >
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div
                        className="sidebar-user-avatar"
                        title={username || "User"}
                    >
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={username || "User"}
                            />
                        ) : (
                            username.charAt(0).toUpperCase() || "?"
                        )}
                    </div>
                </div>

                
            </div>

            <nav className="sidebar-nav">
                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "dashboard"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("dashboard")}
                >
                    <span className="sidebar-icon">◈</span>
                    <span>Dashboard</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "tasks"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("tasks")}
                >
                    <span className="sidebar-icon">✓</span>
                    <span>Tasks</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "profile"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("profile")}
                >
                    <span className="sidebar-icon">◉</span>
                    <span>Profile</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "settings"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("settings")}
                >
                    <span className="sidebar-icon">⚙️</span>
                    <span>Settings</span>
                </button><button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "feedback"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("feedback")}
                >
                    <span className="sidebar-icon">✦</span>
                    <span>Feedback</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "thanks"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("thanks")}
                >
                    <span className="sidebar-icon">♡</span>
                    <span>Thanks</span>
                </button>

                <button
                    type="button"
                    className={`sidebar-link ${
                        currentPage === "meditation"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => handleNavigate("meditation")}
                >
                    <span className="sidebar-icon">☾</span>
                    <span>Meditation</span>
                </button>
            </nav>

            <div className="sidebar-footer">
                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;