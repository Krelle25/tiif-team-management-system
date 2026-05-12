<script>
    import { onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { attendEvent, createEvent, getEvents } from '../util/fetchApi.js'
    import { currentUser } from "../stores/authStore.js";
    import toast from 'svelte-5-french-toast';

    let { navigate } = $props();

    let events = $state([]);

    onMount(async () => {
        try {
            events = await getEvents();
        } catch (error) {
            console.log(error);
            events = [];
        }
    });

    let title = $state('');
    let description = $state('');
    let type = $state('training');
    let eventDate = $state('');

    // creates event
    async function handleCreateEvent(event) {
        event.preventDefault();

        try {
            const newEvent = await createEvent({
                title,
                description,
                type,
                eventDate
            });

            events = [...events, newEvent];

            title = '';
            description = '';
            type = 'training';
            eventDate = '';

            toast.success("Event created");
        } catch (error) {
            toast.error(error.message || "Could not create event");
        }
    }

    // handles events attendees
    async function handleAttend(eventId) {
        try {
            await attendEvent(eventId);
            events = await getEvents();
            toast.success("Attendance registered");
        } catch (error) {
            toast.error(error.message || "Could not register attendance");
        }
    }

</script>

<Navbar {navigate} />

<h1>Events</h1>

{#if events.length === 0}
    <p>No events yet</p>
{:else}
    {#each events as event}
        <article>
            <h2>{event.title}</h2>

            <p>{event.description}</p>

            <p>
                {event.type} -
                    {new Date(event.event_date).toLocaleString('da-DK', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit'
                    })
                }
            </p>
            <button onclick={() => handleAttend(event.id)}>Attend</button>
            <p>{event.attendee_count} attending</p>
        </article>
    {/each}
{/if}

{#if $currentUser.role === 'admin' || $currentUser.role ==='coach'}

<h2 class="event-create">Create an event</h2>
    <form onsubmit={handleCreateEvent}>
        <label for="event-title">Title</label>
        <input
            id="event-title"
            type="text"
            placeholder="Wednesday Training"
            bind:value={title}
            required
        />

        <label for="event-description">Description</label>
        <input
            id="event-description"
            type="text"
            placeholder="Possession and shooting drills"
            bind:value={description}
            required
        />

        <label for="event-type">Type</label>
        <select
            id="event-type" bind:value={type} required>
            <option value="training">Training</option>
            <option value="match">Match</option>
        </select>

        <label for="event-date">Date and time</label>
        <input
            id="event-date"
            type="datetime-local"
            bind:value={eventDate}
            required
        />

        <button type="submit">Create event</button>
    </form>
{/if}