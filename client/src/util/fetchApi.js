const BASE_URL = import.meta.env.VITE_BASE_URL;

async function parseResponse(res) {
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
        return await res.json();
    }

    const text = await res.text();
    return { message: text || 'Unexpected server response' };
}

async function request(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    const data = await parseResponse(res);

    if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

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

export function getEvents() {
    return request("/events");
}

export function createEvent(eventData) {
    return request("/events", {
        method: 'POST',
        body: JSON.stringify(eventData)
    });
}

export function attendEvent(eventId) {
    return request(`/events/${eventId}/attend`, {
        method: 'POST'
    });
}

export function getPosts() {
    return request("/posts");

}

export function createPost(postData) {
    return request("/posts", {
        method: 'POST',
        body: JSON.stringify(postData)
    });
}

export function commentOnPost(postId, content) {
    return request(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
    });
}