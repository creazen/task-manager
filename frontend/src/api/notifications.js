import { request } from "./client";

export async function getNotifications() {
    return request("/notifications/");
}

export async function markNotificationRead(notificationId) {
    return request(
        `/notifications/${notificationId}/read/`,
        {
            method: "POST",
        }
    );
}