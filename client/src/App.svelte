<script>
    import './app.css';
    import { onMount } from 'svelte';
    import { Toaster } from 'svelte-5-french-toast';

    import Login from './pages/Login.svelte';
    import Dashboard from './pages/Dashboard.svelte';
    import Events from './pages/Events.svelte';
    import Match from './pages/Match.svelte';
    import PostBoard from './pages/PostBoard.svelte';
    import Admin from './pages/Admin.svelte';

    import { getUser } from './util/fetchApi.js';
    import { currentUser } from './stores/authStore.js';

    let loading = $state(true);
    let path = $state(window.location.pathname);

    function navigate(to) {
        history.pushState({}, '', to);
        path = to;
    }

    onMount(async () => {
        window.addEventListener('popstate', () => {
            path = window.location.pathname;
        });

        try {
            const data = await getUser();
            currentUser.set(data.user);
        } catch {
            currentUser.set(null);
        } finally {
            loading = false;
        }
    });
</script>

<Toaster />

{#if loading}
    <p>Loading...</p>
{:else if !$currentUser}
    <Login />
{:else}
    {#if path === '/dashboard' || path === '/'}
        <Dashboard {navigate} />
    {:else if path === '/events'}
        <Events {navigate} />
    {:else if path === '/match'}
        <Match {navigate} />
    {:else if path === '/posts'}
        <PostBoard {navigate} />
    {:else if path === '/admin'}
        <Admin {navigate} />
    {:else}
        <Dashboard {navigate} />
    {/if}
{/if}