import { useEffect, useRef, useState } from "react";

import {
    getNotifications,
    markNotificationRead,
} from "../../api/notifications";

import { getProfile } from "../../api/profile";

import NotificationDropdown from "../NotificationDropdown/NotificationDropdown";
import "./Navbar.css";

function Navbar({ onMenuClick, currentPage }) {
    const [notifications, setNotifications] = useState([]);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const [user, setUser] = useState(null);

    const notificationRef = useRef(null);

    const pageTitles = {
        dashboard: "Dashboard",
        tasks: "Tasks",
        profile: "Profile",
        settings: "Settings",
        thanks: "Thanks",
        feedback: "Feedback",
        meditation: "Meditation",
        auth: "Auth",
    };

    const title = pageTitles[currentPage] || "Dashboard";

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    // Load the current user's profile.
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

    // Load notifications.
    useEffect(() => {
        let active = true;

        async function loadNotifications() {
            setLoadingNotifications(true);

            try {
                const data = await getNotifications();

                if (!active) return;

                const formattedNotifications = (
                    data.notifications || []
                ).map((notification) => ({
                    ...notification,
                    isRead: notification.is_read,
                    time: new Date(
                        notification.created_at
                    ).toLocaleString(),
                }));

                setNotifications(formattedNotifications);
            } catch (error) {
                console.error(
                    "Failed to load notifications:",
                    error
                );
            } finally {
                if (active) {
                    setLoadingNotifications(false);
                }
            }
        }

        loadNotifications();

        return () => {
            active = false;
        };
    }, []);

    // Close notifications when clicking outside.
    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setNotificationsOpen(false);
            }
        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );
        };
    }, []);

    async function handleRead(notificationId) {
        const notification = notifications.find(
            (item) => item.id === notificationId
        );

        if (!notification || notification.isRead) return;

        try {
            await markNotificationRead(notificationId);

            setNotifications((current) =>
                current.map((item) =>
                    item.id === notificationId
                        ? { ...item, isRead: true }
                        : item
                )
            );
        } catch (error) {
            console.error(
                "Failed to mark notification as read:",
                error
            );
        }
    }async function handleMarkAllRead() {
        const unreadNotifications = notifications.filter(
            (notification) => !notification.isRead
        );

        try {
            await Promise.all(
                unreadNotifications.map((notification) =>
                    markNotificationRead(notification.id)
                )
            );

            setNotifications((current) =>
                current.map((notification) => ({
                    ...notification,
                    isRead: true,
                }))
            );
        } catch (error) {
            console.error(
                "Failed to mark all notifications as read:",
                error
            );
        }
    }

    const username = user?.username || "";
    const avatarUrl = user?.avatar || "";

    return (
        <header className="navbar">
            <div className="navbar-left">
                <button
                    type="button"
                    className="navbar-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open menu"
                >
                    ☰
                </button>

                <div>
                    <span className="navbar-label">
                        Workspace
                    </span>

                    <h1>{title}</h1>
                </div>
            </div>

            <div className="navbar-right">
                <div
                    className="navbar-notification-wrapper"
                    ref={notificationRef}
                >
                    <button
                        type="button"
                        className="navbar-icon-button navbar-notification-button"
                        onClick={() =>
                            setNotificationsOpen(
                                (current) => !current
                            )
                        }
                        aria-label="Notifications"
                        aria-expanded={notificationsOpen}
                    >
                        🔔

                        {unreadCount > 0 && (
                            <span className="navbar-notification-badge">
                                {unreadCount > 9
                                    ? "9+"
                                    : unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <NotificationDropdown
                            notifications={notifications}
                            onRead={handleRead}
                            onMarkAllRead={handleMarkAllRead}
                            onClose={() =>
                                setNotificationsOpen(false)
                            }
                        />
                    )}
                </div>

                <div
                    className="navbar-avatar"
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
        </header>
    );
}

export default Navbar;