import { request } from "./request.js";

export function getUsers() {
    return request("/users");
}

export function updateUserRole(userId, role) {
    return request(`/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role })
    });
}