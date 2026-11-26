import { request } from "./client";

// Change the authenticated user's password
export async function changePassword(passwordData) {
    return request("/users/change-password/", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            current_password: passwordData.currentPassword,
            new_password: passwordData.newPassword,
        }),
    });
}