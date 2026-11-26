import { request } from "./client";

// Fetch the authenticated user's profile
export async function getProfile() {
    return request("/profile/");
}

// Update the profile and upload images
export async function updateProfile(profileData) {
    const formData = new FormData();

    Object.entries(profileData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    return request("/profile/update/", {
        method: "PATCH",
        body: formData,
    });
}