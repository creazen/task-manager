import { request } from "./client";

export async function getTasks(params = {}) {
    const query = new URLSearchParams();

    Object.entries(params).forEach(
        ([key, value]) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                query.append(key, value);
            }
        }
    );

    const queryString = query.toString();

    const endpoint = queryString
        ? `/tasks/?${queryString}`
        : "/tasks/";

    return request(endpoint);
}

export async function getTaskStatistics() {
    return request("/tasks/statistics/");
}

export async function createTask(taskData) {
    const formData = new FormData();

    Object.entries(taskData).forEach(
        ([key, value]) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                formData.append(key, value);
            }
        }
    );

    return request("/tasks/create/", {
        method: "POST",
        body: formData,
    });
}

export async function getTask(taskId) {
    return request(`/tasks/${taskId}/`);
}

export async function updateTask(
    taskId,
    taskData
) {
    const formData = new FormData();

    Object.entries(taskData).forEach(
        ([key, value]) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                formData.append(key, value);
            }
        }
    );

    return request(
        `/tasks/${taskId}/update/`,
        {
            method: "PATCH",
            body: formData,
        }
    );
}

export async function deleteTask(taskId) {
    return request(
        `/tasks/${taskId}/delete/`,
        {
            method: "DELETE",
        }
    );
}

export async function updateTaskStatus(
    taskId,
    status
) {
    return request(
        `/tasks/${taskId}/status/`,
        {
            method: "PATCH",
            headers: {
                "Content-Type":
                    "application/json",
            },
            body: JSON.stringify({
                status,
            }),
        }
    );
}