<script>
    import Navbar from '../components/Navbar.svelte';

    let { navigate } = $props();
</script>

<Navbar {navigate} />

<main>
    <h1>Dashboard</h1>
    <p>Welcome to TIIF Matchday</p>
</main>