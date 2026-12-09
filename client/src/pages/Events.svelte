<script>
    import { onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { getEvents, createEvent, updateAttendance, updateEvent, deleteEvent } from '../util/api/eventApi.js';
    import { currentUser } from "../stores/authStore.js";
    import toast from 'svelte-5-french-toast';

    import { socket } from "../util/socket.js";

    let events = $state([]);

    onMount(async () => {
        try {
            events = await getEvents();
        } catch (error) {
            toast.error(error.message || "Could not load events")
        }

        // receives "attendance-updated", maps over the events array, and replaces only the event that matches the id
        socket.on("attendance-updated", (updatedEvent) => {
            events = events.map((event) => 
                event.id === updatedEvent.id ? updatedEvent : event
            );
        });

        // cleanup - prevents multiple sockets listening
        return () => {
            socket.off("attendance-updated");
        };
    });

    let title = $state('');
    let description = $state('');
    let type = $state('training');
    let eventDate = $state('');
    
    let editingEventId = $state(null);
    let editTitle = $state('');
    let editDescription = $state('');
    let editType = $state('training');
    let editEventDate = $state('');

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

    // handles events attendees (coming / not_coming)
    async function handleAttendance(eventId, status) {
    try {
        const result = await updateAttendance(eventId, status);

        // replaces old array with new array 
        events = events.map((event) =>
            event.id === result.event.id ? result.event : event
        );

        // message from backend
        toast.success(result.message);
    } catch (error) {
        toast.error(error.message || "Could not update attendance");
    }
}

    // pre-fills the edit form with existing event data
    function startEdit(event) {
        editingEventId = event.id;
        editTitle = event.title;
        editDescription = event.description;
        editType = event.type;
        editEventDate = event.event_date.slice(0,16);
    }

    async function handleUpdateEvent(event) {
        event.preventDefault();

        try {
            const updatedEvent = await updateEvent(editingEventId, {
                title: editTitle,
                description: editDescription,
                type: editType,
                eventDate: editEventDate
            });

            events = events.map((event) => event.id === editingEventId ? updatedEvent : event);

            editingEventId = null;

            toast.success("Event updated");
        } catch (error) {
            toast.error(error.message || "Could not update event");
        }
    }

    async function handleDeleteEvent (eventId) {
        await deleteEvent(eventId);
        events = events.filter((event) => event.id !== eventId);
        toast.success("Event deleted");
    }

</script>

<Navbar />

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
                })};
            </p>

            <button onclick={() => handleAttendance(event.id, "coming")}>
                Coming
            </button>

            <button onclick={() => handleAttendance(event.id, "not_coming")}>
                Not coming
            </button>

            <p> 
                {event.coming_count ?? 0} coming · {event.not_coming_count ?? 0} not coming <!-- nullish operator -->
            </p>

            {#if $currentUser.role === 'admin' || $currentUser.role === 'coach'}
                <button onclick={() => startEdit(event)}>Edit</button>
                <button onclick={() => handleDeleteEvent(event.id)}>Delete</button>
            {/if}

            {#if editingEventId === event.id}
                <form onsubmit={handleUpdateEvent}>
                    <label for={"edit-title-" + event.id}>Title</label>
                    <input
                        id={"edit-title-" + event.id}
                        type="text"
                        bind:value={editTitle}
                        required
                    />

                    <label for={"edit-description-" + event.id}>Description</label>
                    <input
                        id={"edit-description-" + event.id}
                        type="text"
                        bind:value={editDescription}
                        required
                    />

                    <label for={"edit-type-" + event.id}>Type</label>
                    <select id={"edit-type-" + event.id} bind:value={editType} required>
                        <option value="training">Training</option>
                        <option value="match">Match</option>
                    </select>

                    <label for={"edit-date-" + event.id}>Date and time</label>
                    <input
                        id={"edit-date-" + event.id}
                        type="datetime-local"
                        bind:value={editEventDate}
                        required
                    />

                    <button type="submit">Save changes</button>
                    <button type="button" onclick={() => editingEventId = null}>Cancel</button>
                </form>
            {/if}
        </article>
    {/each}
{/if}

{#if $currentUser.role === 'admin' || $currentUser.role === 'coach'}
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
        <select id="event-type" bind:value={type} required>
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


<style>
    h1,
    .event-create {
        color: var(--primary);
    }

    article {
        display: grid;
        gap: 0.6rem;
    }

    article h2,
    article p {
        margin: 0;
    }

    article h2 {
        color: var(--primary);
    }

    article button {
        width: fit-content;
        margin-right: 0.5rem;
    }

    form {
        max-width: 520px;
        }
</style>
