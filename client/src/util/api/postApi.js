import { request } from './request.js';

export function getPosts() {
    return request("/posts");
}

export function createPost(postData) {
    return request("/posts", {
        method: 'POST',
        body: JSON.stringify(postData)
    });
}

export function createComment(postId, content) {
    return request(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
    });
}

export function updatePost(postId, postData) {
    return request(`/posts/${postId}`, {
        method: 'PATCH',
        body: JSON.stringify(postData)
    });
}

export function deletePost(postId) {
    return request(`/posts/${postId}`, {
        method: 'DELETE'
    });
}