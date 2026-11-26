import { request } from "./client";

export async function getComments() {
    return request("/comments/");
}

export async function createComment(message) {
    return request("/comments/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
    });
}