
import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
    login,
    register,
    forgotPassword,
} from "../../api/auth";

import "./auth.css";

function Auth({onNavigate}) {
    const [mode, setMode] = useState("login");
    const { loginSuccess } = useAuth();

    const [showPassword, setShowPassword] =
        useState(false);

    const [showRegisterPassword, setShowRegisterPassword] =
        useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loginForm, setLoginForm] = useState({
        username: "",
        password: "",
    });

    const [registerForm, setRegisterForm] = useState({
        username: "",
        email: "",
        password: "",
        passwordConfirm: "",
    });

    const [forgotEmail, setForgotEmail] =
        useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const touchStartX = useRef(null);

    function clearMessages() {
        setError("");
        setSuccess("");
    }

    function changeMode(nextMode) {
        setMode(nextMode);
        clearMessages();
    }

    function handleTouchStart(event) {
        touchStartX.current =
            event.touches[0].clientX;
    }

    function handleTouchEnd(event) {
        if (touchStartX.current === null) {
            return;
        }

        const touchEndX =
            event.changedTouches[0].clientX;

        const distance =
            touchEndX - touchStartX.current;

        const swipeThreshold = 60;

        if (Math.abs(distance) >= swipeThreshold) {
            if (distance < 0) {
                changeMode("register");
            } else {
                changeMode("login");
            }
        }

        touchStartX.current = null;
    }

    function handleLoginChange(event) {
        const { name, value } = event.target;

        setLoginForm((current) => ({
            ...current,
            [name]: value,
        }));

        clearMessages();
    }

    function handleRegisterChange(event) {
        const { name, value } = event.target;

        setRegisterForm((current) => ({
            ...current,
            [name]: value,
        }));

        clearMessages();
    }

    function handleForgotEmailChange(event) {
        setForgotEmail(event.target.value);
        clearMessages();
    }

    async function handleLoginSubmit(event) {
    event.preventDefault();

    clearMessages();
    setIsSubmitting(true);

    try {
        await login(
            loginForm.username,
            loginForm.password
        );

        loginSuccess();
        onNavigate("dashboard");
    } catch (error) {
        setError(
            error.data?.detail ||
                error.data?.non_field_errors?.[0] ||
                "Invalid username or password."
        );
    } finally {
        setIsSubmitting(false);
    }}
    async function handleRegisterSubmit(event) {
        event.preventDefault();

        clearMessages();

        if (
            registerForm.password !==
            registerForm.passwordConfirm
        ) {
            setError(
                "Password confirmation does not match."
            );

            return;
        }

        setIsSubmitting(true);

        try {
            await register({
                username: registerForm.username,
                email: registerForm.email,
                password: registerForm.password,
                passwordConfirm:
                    registerForm.passwordConfirm,
            });

            setSuccess(
                "Account created successfully. You can now sign in."
            );

            setRegisterForm({
                username: "",
                email: "",
                password: "",
                passwordConfirm: "",
            });

            setShowRegisterPassword(false);
            setShowConfirmPassword(false);

            setTimeout(() => {
                changeMode("login");
            }, 1200);
        } catch (error) {
            const data = error.data;

            if (data) {
                const firstFieldError =
                    data.username?.[0] ||
                    data.email?.[0] ||
                    data.password?.[0] ||
                    data.password_confirm?.[0];

                setError(
                    firstFieldError ||
                        data.detail ||
                        "Unable to create your account."
                );
            } else {
                setError(
                    "Unable to create your account."
                );
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleForgotSubmit(event) {
        event.preventDefault();

        clearMessages();
        setIsSubmitting(true);

        try {
            await forgotPassword(forgotEmail);

            setSuccess(
                "If an account exists with this email, reset instructions have been sent."
            );

            setForgotEmail("");
        } catch (error) {
            const data = error.data;

            setError(
                data?.detail ||
                    data?.email?.[0] ||
                    "Unable to process the password reset request."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <div
                className={`auth-slider ${mode}`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <section className="auth-card">

                    {/* =========================
                        FORGOT PASSWORD
                    ========================== */}

                    {mode === "forgot" && (
                        <>
                            <div className="auth-header">
                                <span className="auth-eyebrow">
                                    Account recovery
                                </span>

                                <h1>Reset password</h1>

                                <p>
                                    Enter your email and
                                    we'll send you
                                    instructions to reset
                                    your password.
                                </p>
                            </div>

                            <form
                                className="auth-form"
                                onSubmit={
                                    handleForgotSubmit
                                }
                            >
                                <label>
                                    Email

                                    <input
                                        type="email"
                                        name="email"
                                        value={forgotEmail}
                                        onChange={
                                            handleForgotEmailChange
                                        }
                                        placeholder="you@example.com"
                                        required
                                    />
                                </label>

                                {error && (
                                    <p className="auth-error">
                                        {error}
                                    </p>
                                )}

                                {success && (
                                    <p className="auth-success">
                                        {success}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="auth-button"
                                    disabled={
                                        isSubmitting
                                    }
                                >
                                    {isSubmitting
                                        ? "Sending..."
                                        : "Send reset link"}
                                </button>
                            </form>

                            <div className="auth-switch">
                                <button
                                    type="button"
                                    onClick={() =>
                                        changeMode(
                                            "login"
                                        )
                                    }
                                >
                                    ← Back to login
                                </button>
                            </div>
                        </>
                    )}

                    {/* =========================
                        LOGIN
                    ========================== */}

                    {mode === "login" && (
                        <>
                            <div className="auth-header">
                                <span className="auth-eyebrow">
                                    Welcome back
                                </span>

                                <h1>Sign in</h1>

                                <p>
                                    Continue managing your
                                    tasks.
                                </p>
                            </div>

                            <form
                                className="auth-form"
                                onSubmit={
                                    handleLoginSubmit
                                }
                            >
                                <label>
                                    Username

                                    <input
                                        type="text"
                                        name="username"
                                        value={
                                            loginForm.username
                                        }
                                        onChange={
                                            handleLoginChange
                                        }
                                        placeholder="username"
                                        required
                                    />
                                </label>

                                <label>
                                    Password

                                    <div className="password-field">
                                        <input
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="password"
                                            value={
                                                loginForm.password
                                            }
                                            onChange={
                                                handleLoginChange
                                            }
                                            placeholder="••••••••"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() =>
                                                setShowPassword(
                                                    !showPassword
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword
                                                ? "◉"
                                                : "○"}
                                        </button>
                                    </div>
                                </label>

                                {error && (
                                    <p className="auth-error">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="auth-button"
                                    disabled={
                                        isSubmitting
                                    }
                                >
                                    {isSubmitting
                                        ? "Signing in..."
                                        : "Sign in"}
                                </button>
                            </form>

                            <button
                                type="button"
                                className="forgot-password"
                                onClick={() =>
                                    changeMode("forgot")
                                }
                            >
                                Forgot password?
                            </button>

                            <div className="auth-switch">
                                <span>
                                    Don't have an account?
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        changeMode(
                                            "register"
                                        )
                                    }
                                >
                                    Create account
                                </button>
                            </div>
                        </>
                    )}

                    {/* =========================
                        REGISTER
                    ========================== */}

                    {mode === "register" && (
                        <>
                            <div className="auth-header">
                                <span className="auth-eyebrow">
                                    Get started
                                </span>

                                <h1>Create account</h1>

                                <p>
                                    Start organizing your
                                    work.
                                </p>
                            </div>

                            <form
                                className="auth-form"
                                onSubmit={
                                    handleRegisterSubmit
                                }
                            >
                                <label>
                                    Username

                                    <input
                                        type="text"
                                        name="username"
                                        value={
                                            registerForm.username
                                        }
                                        onChange={
                                            handleRegisterChange
                                        }
                                        placeholder="Choose a username"
                                        required
                                    />
                                </label>

                                <label>
                                    Email

                                    <input
                                        type="email"
                                        name="email"
                                        value={
                                            registerForm.email
                                        }
                                        onChange={
                                            handleRegisterChange
                                        }
                                        placeholder="you@example.com"
                                        required
                                    />
                                </label>

                                <label>
                                    Password

                                    <div className="password-field">
                                        <input
                                            type={
                                                showRegisterPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="password"
                                            value={
                                                registerForm.password
                                            }
                                            onChange={
                                                handleRegisterChange
                                            }
                                            placeholder="••••••••"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() =>
                                                setShowRegisterPassword(
                                                    !showRegisterPassword
                                                )
                                            }
                                            aria-label={
                                                showRegisterPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showRegisterPassword
                                                ? "◉"
                                                : "○"}
                                        </button>
                                    </div>
                                </label>

                                <label>
                                    Confirm password

                                    <div className="password-field">
                                        <input
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="passwordConfirm"
                                            value={
                                                registerForm.passwordConfirm
                                            }
                                            onChange={
                                                handleRegisterChange
                                            }
                                            placeholder="••••••••"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showConfirmPassword
                                                ? "◉"
                                                : "○"}
                                        </button>
                                    </div>
                                </label>

                                {error && (
                                    <p className="auth-error">
                                        {error}
                                    </p>
                                )}

                                {success && (
                                    <p className="auth-success">
                                        {success}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="auth-button"
                                    disabled={
                                        isSubmitting
                                    }
                                >
                                    {isSubmitting
                                        ? "Creating..."
                                        : "Create account"}
                                </button>
                            </form>

                            <div className="auth-switch">
                                <span>
                                    Already have an account?
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        changeMode(
                                            "login"
                                        )
                                    }
                                >
                                    Sign in
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Auth;
