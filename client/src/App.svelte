<script>
    import './app.css';

    import { Router, Route } from "svelte-routing";
    import { onMount } from 'svelte';
    import { Toaster } from 'svelte-5-french-toast';

    import Login from './pages/Login.svelte';
    import Dashboard from './pages/Dashboard.svelte';
    import Events from './pages/Events.svelte';
    import Match from './pages/Match.svelte';
    import PostBoard from './pages/PostBoard.svelte';
    import Admin from './pages/Admin.svelte';
    import Profile from './pages/Profile.svelte';

    import Footer from './components/Footer.svelte';
    import { getUser } from './util/api/authApi.js';
    import { currentUser } from './stores/authStore.js';

    let loading = $state(true);

    onMount(async () => {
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
    <Router>
        <div class="page-content">
            <Route path="/">
                <Dashboard />
            </Route>

            <Route path="/dashboard">
                <Dashboard />
            </Route>

            <Route path="/events">
                <Events />
            </Route>

            <Route path="/match">
                <Match />
            </Route>

            <Route path="/posts">
                <PostBoard />
            </Route>

            <Route path="/admin">
                <Admin />
            </Route>

            <Route path="/profile">
                <Profile />
            </Route>
        </div>

        <Footer />
    </Router>
{/if}