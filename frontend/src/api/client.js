const API_BASE_URL =
    import.meta.env.VITE_API_URL || "/api";

function getAccessToken() {
    return localStorage.getItem("accessToken");
}

function getRefreshToken() {
    return localStorage.getItem("refreshToken");
}

function saveTokens(access, refresh = null) {
    localStorage.setItem("accessToken", access);

    if (refresh) {
        localStorage.setItem(
            "refreshToken",
            refresh
        );
    }
}

function clearTokens() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
}

async function refreshAccessToken() {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        return null;
    }

    const response = await fetch(
        `${API_BASE_URL}/token/refresh/`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                refresh: refreshToken,
            }),
        }
    );

    if (!response.ok) {
        clearTokens();
        return null;
    }

    const data = await response.json();

    saveTokens(data.access);

    return data.access;
}

async function request(
    endpoint,
    options = {},
    retry = true
) {
    const headers = new Headers(
        options.headers || {}
    );

    const accessToken = getAccessToken();

    if (accessToken) {
        headers.set(
            "Authorization",
            `Bearer ${accessToken}`
        );
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers,
        }
    );

    if (
        response.status === 401 &&
        retry &&
        getRefreshToken()
    ) {
        const newAccessToken =
            await refreshAccessToken();

        if (newAccessToken) {
            return request(
                endpoint,
                options,
                false
            );
        }
    }

    if (!response.ok) {
        let errorData = null;

        try {
            errorData = await response.json();
        } catch {
            errorData = null;
        }

        const error = new Error(
            errorData?.detail ||
            "Request failed."
        );

        error.status = response.status;
        error.data = errorData;

        throw error;
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export {
    API_BASE_URL,
    request,
    getAccessToken,
    getRefreshToken,
    saveTokens,
    clearTokens,
};