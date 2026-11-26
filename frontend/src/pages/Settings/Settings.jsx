import { useEffect, useState } from "react";

import {
    getCustomBackground,
    removeCustomBackground,
    setCustomBackground,
} from "../../data/customBackground";

import { changePassword } from "../../api/settings";

import "./Settings.css";

function Settings() {
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [passwordVisibility, setPasswordVisibility] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
    });

    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [notifications, setNotifications] = useState({
        taskNotifications: true,
        taskReminders: false,
    });

    const [themeEnabled, setThemeEnabled] = useState(() => {
        return localStorage.getItem("themeEnabled") !== "false";
    });

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") || "light";
    });

    const [customBackground, setCustomBackgroundState] =
        useState(getCustomBackground);

    useEffect(() => {
        localStorage.setItem("themeEnabled", String(themeEnabled));

        if (!themeEnabled) {
            document.documentElement.dataset.theme = "light";
            return;
        }

        document.documentElement.dataset.theme = theme;
        localStorage.setItem("theme", theme);
    }, [themeEnabled, theme]);

    useEffect(() => {
        return () => {
            // The shared background manager owns the URL.
        };
    }, [customBackground]);

    function handlePasswordChange(event) {
        const { name, value } = event.target;

        setPasswordForm((current) => ({
            ...current,
            [name]: value,
        }));

        setPasswordMessage("");
        setPasswordError("");
    }

    function togglePasswordVisibility(field) {
        setPasswordVisibility((current) => ({
            ...current,
            [field]: !current[field],
        }));
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (!passwordForm.currentPassword) {
            setPasswordError("Please enter your current password.");
            return;
        }

        if (!passwordForm.newPassword) {
            setPasswordError("Please enter a new password.");
            return;
        }

        if (
            passwordForm.newPassword ===
            passwordForm.currentPassword
        ) {
            setPasswordError(
                "Your new password must be different from your current password."
            );
            return;
        }

        if (
            passwordForm.newPassword !==
            passwordForm.confirmPassword
        ) {
            setPasswordError("Passwords do not match.");
            return;
        }

        try {
            setPasswordLoading(true);

            const result = await changePassword(passwordForm);

            setPasswordMessage(
                result?.message || "Password changed successfully."
            );

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            setPasswordVisibility({
                currentPassword: false,
                newPassword: false,
                confirmPassword: false,
            });
        } catch (error) {
            console.error("Failed to change password:", error);

            const details = error?.data;
            const errorValue = details?.error;
            const firstError = errorValue
                ? Array.isArray(errorValue)
                    ? errorValue[0]
                    : errorValue
                : details
                    ? Object.values(details).flat()[0]
                    : null;setPasswordError(
                typeof firstError === "string"
                    ? firstError
                    : "Unable to change password. Please check your details and try again."
            );
        } finally {
            setPasswordLoading(false);
        }
    }

    function toggleNotification(setting) {
        setNotifications((current) => ({
            ...current,
            [setting]: !current[setting],
        }));
    }

    function handleThemeChange(value) {
        setTheme(value);
    }

    function toggleThemes() {
        setThemeEnabled((current) => !current);
    }

    function handleCustomBackgroundChange(event) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "video/mp4",
            "video/webm",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert(
                "Please select a JPG, PNG, WEBP, MP4, or WEBM file."
            );
            event.target.value = "";
            return;
        }

        const maxSize = 10 * 1024 * 1024;

        if (file.size > maxSize) {
            alert("Background file must be less than 10MB.");
            event.target.value = "";
            return;
        }

        setCustomBackground(file);

        const savedBackground = getCustomBackground();

        setCustomBackgroundState(savedBackground);
        setTheme("custom");

        event.target.value = "";
    }

    function handleUseCustomBackground() {
        if (!customBackground) {
            return;
        }

        setTheme("custom");
    }

    function handleRemoveCustomBackground() {
        removeCustomBackground();
        setCustomBackgroundState(null);

        if (theme === "custom") {
            setTheme("light");
        }
    }

    return (
        <div className="settings-page">
            <section className="settings-header">
                <div>
                    <span className="settings-eyebrow">
                        Preferences
                    </span>

                    <h2>Settings</h2>

                    <p>
                        Manage your account preferences and
                        workspace experience.
                    </p>
                </div>
            </section>

            {/* Security */}

            <section className="settings-section">
                <div className="settings-section-header">
                    <div>
                        <span className="settings-section-eyebrow">
                            Security
                        </span>

                        <h3>Password &amp; Security</h3>

                        <p>
                            Keep your account secure by
                            regularly updating your password.
                        </p>
                    </div>
                </div>

                <form
                    className="settings-form"
                    onSubmit={handlePasswordSubmit}
                >
                    <label>
                        Current password

                        <div className="password-input-wrapper">
                            <input
                                type={
                                    passwordVisibility.currentPassword
                                        ? "text"
                                        : "password"
                                }
                                name="currentPassword"
                                value={passwordForm.currentPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                required
                            /><button
                                type="button"
                                onClick={() =>
                                    togglePasswordVisibility("currentPassword")
                                }
                                aria-label={
                                    passwordVisibility.currentPassword
                                        ? "Hide current password"
                                        : "Show current password"
                                }
                            >
                                {passwordVisibility.currentPassword
                                    ? "Hide"
                                    : "Show"}
                            </button>
                        </div>
                    </label>

                    <label>
                        New password

                        <div className="password-input-wrapper">
                            <input
                                type={
                                    passwordVisibility.newPassword
                                        ? "text"
                                        : "password"
                                }
                                name="newPassword"
                                value={passwordForm.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    togglePasswordVisibility("newPassword")
                                }
                                aria-label={
                                    passwordVisibility.newPassword
                                        ? "Hide new password"
                                        : "Show new password"
                                }
                            >
                                {passwordVisibility.newPassword
                                    ? "Hide"
                                    : "Show"}
                            </button>
                        </div>
                    </label>

                    <label>
                        Confirm new password

                        <div className="password-input-wrapper">
                            <input
                                type={
                                    passwordVisibility.confirmPassword
                                        ? "text"
                                        : "password"
                                }
                                name="confirmPassword"
                                value={passwordForm.confirmPassword}
                                onChange={handlePasswordChange}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    togglePasswordVisibility("confirmPassword")
                                }
                                aria-label={
                                    passwordVisibility.confirmPassword
                                        ? "Hide password confirmation"
                                        : "Show password confirmation"
                                }
                            >
                                {passwordVisibility.confirmPassword
                                    ? "Hide"
                                    : "Show"}
                            </button>
                        </div>
                    </label>{passwordMessage && (
                        <p role="status">
                            {passwordMessage}
                        </p>
                    )}

                    {passwordError && (
                        <p role="alert">
                            {passwordError}
                        </p>
                    )}

                    <div className="settings-actions">
                        <button
                            type="submit"
                            className="settings-primary-button"
                            disabled={passwordLoading}
                        >
                            {passwordLoading
                                ? "Changing password..."
                                : "Change password"}
                        </button>
                    </div>
                </form>
            </section>

            {/* Notifications */}

            <section className="settings-section">
                <div className="settings-section-header">
                    <div>
                        <span className="settings-section-eyebrow">
                            Preferences
                        </span>

                        <h3>Notifications</h3>

                        <p>
                            Choose which notifications you
                            want to receive.
                        </p>
                    </div>
                </div>

                <div className="settings-options">
                    <div className="settings-option">
                        <div>
                            <strong>Task notifications</strong>

                            <span>
                                Get notified when your tasks change.
                            </span>
                        </div>

                        <button
                            type="button"
                            className={`settings-toggle ${
                                notifications.taskNotifications
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                toggleNotification("taskNotifications")
                            }
                            aria-label="Toggle task notifications"
                            aria-pressed={notifications.taskNotifications}
                        >
                            <span />
                        </button>
                    </div>

                    <div className="settings-option">
                        <div>
                            <strong>Task reminders</strong>

                            <span>
                                Receive reminders about upcoming tasks.
                            </span>
                        </div>

                        <button
                            type="button"
                            className={`settings-toggle ${
                                notifications.taskReminders
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                toggleNotification("taskReminders")
                            }
                            aria-label="Toggle task reminders"
                            aria-pressed={notifications.taskReminders}
                        >
                            <span />
                        </button>
                    </div>
                </div>
            </section>

            {/* Appearance */}

            <section className="settings-section">
                <div className="settings-section-header">
                    <div>
                        <span className="settings-section-eyebrow">
                            Interface
                        </span>

                        <h3>Appearance</h3><p>
                            Choose how the application looks.
                        </p>
                    </div>
                </div>

                {/* Theme activation */}

                <div className="settings-option theme-toggle-option">
                    <div>
                        <strong>Use custom themes</strong>

                        <span>
                            Enable custom visual themes for your workspace.
                        </span>
                    </div>

                    <button
                        type="button"
                        className={`settings-toggle ${
                            themeEnabled ? "active" : ""
                        }`}
                        onClick={toggleThemes}
                        aria-label="Toggle custom themes"
                        aria-pressed={themeEnabled}
                    >
                        <span />
                    </button>
                </div>

                {/* Basic themes */}

                <div className="appearance-group">
                    <span className="appearance-label">
                        Basic themes
                    </span>

                    <div className="theme-options">
                        <button
                            type="button"
                            className={`theme-option ${
                                theme === "light" ? "active" : ""
                            }`}
                            onClick={() => handleThemeChange("light")}
                        >
                            <span className="theme-preview theme-preview-light">
                                Aa
                            </span>

                            <strong>Light</strong>

                            <span>Clean and bright</span>
                        </button>

                        <button
                            type="button"
                            className={`theme-option ${
                                theme === "dark" ? "active" : ""
                            }`}
                            onClick={() => handleThemeChange("dark")}
                        >
                            <span className="theme-preview theme-preview-dark">
                                Aa
                            </span>

                            <strong>Dark</strong>

                            <span>Easier on the eyes</span>
                        </button>
                    </div>
                </div>

                {/* Custom themes */}

                {themeEnabled && (
                    <div className="appearance-group">
                        <span className="appearance-label">
                            Custom themes
                        </span>

                        <div className="theme-options">
                            <button
                                type="button"
                                className={`theme-option ${
                                    theme === "space" ? "active" : ""
                                }`}
                                onClick={() => handleThemeChange("space")}
                            >
                                <span className="theme-preview theme-preview-space">
                                    ✦
                                </span>

                                <strong>Space</strong>

                                <span>Deep and atmospheric</span>
                            </button>

                            <button
                                type="button"
                                className={`theme-option ${
                                    theme === "ocean" ? "active" : ""
                                }`}
                                onClick={() => handleThemeChange("ocean")}
                            >
                                <span className="theme-preview theme-preview-ocean">
                                    ≋
                                </span><strong>Ocean</strong>

                                <span>Calm and refreshing</span>
                            </button>

                            <button
                                type="button"
                                className={`theme-option ${
                                    theme === "cyberpunk" ? "active" : ""
                                }`}
                                onClick={() =>
                                    handleThemeChange("cyberpunk")
                                }
                            >
                                <span className="theme-preview theme-preview-cyberpunk">
                                    ◈
                                </span>

                                <strong>Cyberpunk</strong>

                                <span>Neon and futuristic</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Custom background */}

                {themeEnabled && (
                    <div className="appearance-group">
                        <span className="appearance-label">
                            Custom background
                        </span>

                        <div className="custom-background-box">
                            {customBackground ? (
                                <>
                                    <div className="custom-background-preview">
                                        {customBackground.type === "video" ? (
                                            <video
                                                src={customBackground.url}
                                                autoPlay
                                                muted
                                                loop
                                                playsInline
                                            />
                                        ) : (
                                            <img
                                                src={customBackground.url}
                                                alt="Custom background preview"
                                            />
                                        )}
                                    </div>

                                    <div className="custom-background-info">
                                        <strong>
                                            {customBackground.name}
                                        </strong>

                                        <span>
                                            {customBackground.type === "video"
                                                ? "Video background"
                                                : "Image background"}
                                        </span>
                                    </div>

                                    <div className="custom-background-actions">
                                        <button
                                            type="button"
                                            className="settings-primary-button"
                                            onClick={handleUseCustomBackground}
                                        >
                                            Use this background
                                        </button>

                                        <button
                                            type="button"
                                            className="settings-secondary-button"
                                            onClick={handleRemoveCustomBackground}
                                        >
                                            Remove</button>
                                    </div>
                                </>
                            ) : (
                                <label className="custom-background-upload">
                                    <span className="custom-background-upload-icon">
                                        +
                                    </span>

                                    <strong>
                                        Add custom background
                                    </strong>

                                    <span>
                                        JPG, PNG, WEBP, MP4 or WEBM · Max 10MB
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                                        onChange={handleCustomBackgroundChange}
                                        hidden
                                    />
                                </label>
                            )}
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Settings;