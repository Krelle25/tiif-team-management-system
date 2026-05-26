const BASE_URL = import.meta.env.VITE_BASE_URL;

// parsing of server responses depending on content-type
async function parseResponse(res) {
    const contentType = res.headers.get('content-type') || '';

    // handles JSON-response
    if (contentType.includes('application/json')) {
        return await res.json();
    }

    // fallback for plain text or unexpected response 
    const text = await res.text();
    return {
        message: text || 'Unexpected server response' };
}

// shared fetch helper 
export async function request(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers // spread operators --> insert everything from headers
        },
        ...options
    });

    const data = await parseResponse(res);

    if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}