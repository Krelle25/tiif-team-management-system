// global store to keep track of the logged-in user

import { writable } from 'svelte/store';

export const currentUser = writable(null);