import { useEffect, useState } from "react";

import {
    getCustomBackground,
    subscribeCustomBackground,
} from "../../data/customBackground";

import "./Meditation.css";

function Meditation() {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "light";
    });

    const [customBackground, setCustomBackground] =
        useState(getCustomBackground);

    const [seconds, setSeconds] = useState(300);
    const [isRunning, setIsRunning] = useState(false);
    const [isFullscreen, setIsFullscreen] =
        useState(false);
    const [currentTime, setCurrentTime] =
        useState(new Date());

    useEffect(() => {
        const clock = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(clock);
    }, []);

    useEffect(() => {
        if (!isRunning) {
            return;
        }

        const timer = setInterval(() => {
            setSeconds((current) => {
                if (current <= 1) {
                    setIsRunning(false);
                    return 0;
                }

                return current - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isRunning]);

    useEffect(() => {
        function syncTheme() {
            setTheme(
                localStorage.getItem("theme") ||
                    "light"
            );
        }

        syncTheme();

        window.addEventListener(
            "storage",
            syncTheme
        );

        return () => {
            window.removeEventListener(
                "storage",
                syncTheme
            );
        };
    }, []);

    useEffect(() => {
        return subscribeCustomBackground(
            setCustomBackground
        );
    }, []);

    function formatTimer(value) {
        const minutes = Math.floor(value / 60);

        const remainingSeconds =
            value % 60;

        return `${String(minutes).padStart(
            2,
            "0"
        )}:${String(remainingSeconds).padStart(
            2,
            "0"
        )}`;
    }

    function formatClock(date) {
        return date.toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            }
        );
    }

    function toggleTimer() {
        setIsRunning((current) => !current);
    }

    function resetTimer() {
        setIsRunning(false);
        setSeconds(300);
    }

    function enterFullscreen() {
        setIsFullscreen(true);
    }

    function exitFullscreen() {
        setIsFullscreen(false);
    }

    return (
        <div
            className={`meditation-page ${
                isFullscreen
                    ? "meditation-page-fullscreen"
                    : ""
            }`}
        >
            <div className="meditation-card">
                {customBackground ? (
                    <div className="meditation-background">
                        {customBackground.type ===
                        "video" ? (
                            <video
                                src={
                                    customBackground.url
                                }
                                autoPlay
                                muted
                                loop
                                playsInline
                                aria-hidden="true"
                            />
                        ) : (
                            <img
                                src={
                                    customBackground.url
                                }
                                alt=""
                                aria-hidden="true"
                            />
                        )}
                    </div>
                ) : (
                    <div
                        className={`meditation-background meditation-background-${theme}`}
                    />
                )}

                <div className="meditation-card-content">
                    <div className="meditation-clock">
                        {formatClock(currentTime)}
                    </div>

                    <div className="meditation-timer">
                        {formatTimer(seconds)}
                    </div>

                    <div className="meditation-controls">
                        <button
                            type="button"
                            onClick={toggleTimer}
                        >
                            {isRunning
                                ? "Pause"
                                : "Start"}
                        </button>

                        <button
                            type="button"
                            onClick={resetTimer}
                        >
                            Reset
                        </button>

                        {!isFullscreen && (
                            <button
                                type="button"
                                onClick={
                                    enterFullscreen
                                }
                            >
                                Hide
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {isFullscreen && (
                <button
                    type="button"
                    className="meditation-back-button"
                    onClick={exitFullscreen}
                >
                    ← Back
                </button>
            )}
        </div>
    );
}

export default Meditation;