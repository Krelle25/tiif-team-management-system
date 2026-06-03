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

export function updateAttendance(eventId, status) {
    return request(`/events/${eventId}/attendance`, {
        method: 'POST',
        body: JSON.stringify({ status })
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