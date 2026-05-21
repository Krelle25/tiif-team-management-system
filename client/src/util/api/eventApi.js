import { request } from './request.js';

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

export function updateEvent(eventId, eventData) {
    return request(`/events/${eventId}`, {
        method: 'PATCH',
        body: JSON.stringify(eventData)
    });
}

export function deleteEvent(eventId) {
    return request(`/events/${eventId}`, {
        method: 'DELETE'
    });
}