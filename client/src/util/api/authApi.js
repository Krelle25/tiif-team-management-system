import { request } from './request.js';

export function login(email, password) {
    return request("/auth/login", {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
}

export function signup(username, email, password) {
    return request("/auth/signup", {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
    });
}

export function logout() {
    return request("/auth/logout", {
        method: 'POST'
    });
}

export function getUser() {
    return request("/auth/me");
}