import { useEffect, useState } from "react";

import Sidebar from "../Sidebar/sidebar";
import Navbar from "../Navbar/Navbar";

import {
    getCustomBackground,
    subscribeCustomBackground,
    loadCustomBackground,
} from "../../data/customBackground";

import "./Layout.css";

function getIsDesktop() {
    return window.innerWidth > 900;
}

function Layout({
    children,
    currentPage,
    onNavigate,
}) {
    const [sidebarOpen, setSidebarOpen] = useState(
        getIsDesktop()
    );

    const [customBackground, setCustomBackground] =
        useState(getCustomBackground);

    useEffect(() => {
        function handleResize() {
            setSidebarOpen(getIsDesktop());
        }

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener(
                "resize",
                handleResize
            );
        };
    }, []);

    useEffect(() => {
        const unsubscribe =
            subscribeCustomBackground(
                setCustomBackground
            );

        loadCustomBackground();

        return unsubscribe;
    }, []);

    function toggleSidebar() {
        if (getIsDesktop()) {
            return;
        }

        setSidebarOpen((current) => !current);
    }

    function closeSidebar() {
        if (!getIsDesktop()) {
            setSidebarOpen(false);
        }
    }

    function handleNavigate(page) {
        onNavigate(page);
        closeSidebar();
    }

    return (
        <div className="layout">
            {customBackground && (
                <div className="custom-background-layer">
                    {customBackground.type === "video" ? (
                        <video
                            src={customBackground.url}
                            autoPlay
                            muted
                            loop
                            playsInline
                            aria-hidden="true"
                        />
                    ) : (
                        <img
                            src={customBackground.url}
                            alt=""
                            aria-hidden="true"
                        />
                    )}
                </div>
            )}

            <Sidebar
                isOpen={sidebarOpen}
                currentPage={currentPage}
                onNavigate={handleNavigate}
            />

            {!getIsDesktop() && (
                <button
                    type="button"
                    className={`sidebar-toggle ${
                        sidebarOpen
                            ? "sidebar-toggle-open"
                            : "sidebar-toggle-closed"
                    }`}
                    onClick={toggleSidebar}
                    aria-label={
                        sidebarOpen
                            ? "Close sidebar"
                            : "Open sidebar"
                    }
                    title={
                        sidebarOpen
                            ? "Close sidebar"
                            : "Open sidebar"
                    }
                >
                    {sidebarOpen ? "‹" : "›"}
                </button>
            )}

            {sidebarOpen && !getIsDesktop() && (
                <button
                    type="button"
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                    aria-label="Close sidebar"
                />
            )}

            <div className="layout-main">
                <Navbar
                    onMenuClick={toggleSidebar}
                    currentPage={currentPage}
                />

                <main className="layout-content">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default Layout;