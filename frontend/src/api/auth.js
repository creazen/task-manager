
import {
    request,
    saveTokens,
    clearTokens,
} from "./client";

/**
 * Login
 */
export async function login(username, password) {
    const data = await request("/token/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username,
            password,
        }),
    });

    saveTokens(
        data.access,
        data.refresh
    );

    return data;
}

/**
 * Register
 */
export async function register({
    username,
    email,
    password,
    passwordConfirm,
}) {
    return request("/users/register/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username,
            email,
            password,
            password_confirm: passwordConfirm,
        }),
    });
}

/**
 * Forgot Password
 */
export async function forgotPassword(email) {
    return request("/users/forgot-password/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
        }),
    });
}

/**
 * Logout
 */
export function logout() {
    clearTokens();
}

