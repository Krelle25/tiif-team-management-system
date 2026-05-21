import { request } from './request.js';

export function getMatches() {
    return request("/matches");
}

export function getLineup(matchId) {
    return request(`/matches/${matchId}/lineup`);
}

export function getAvailablePlayers(matchId) {
    return request(`/matches/${matchId}/available-players`);
}

export function saveLineupPlayer(matchId, lineupData) {
    return request(`/matches/${matchId}/lineup`, {
        method: 'POST',
        body: JSON.stringify(lineupData)
    });
}