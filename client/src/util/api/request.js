const BASE_URL = import.meta.env.VITE_BASE_URL;

async function parseResponse(res) {
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
        return await res.json();
    }

    const text = await res.text();
    return { message: text || 'Unexpected server response' };
}

export async function request(path, options = {}) {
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