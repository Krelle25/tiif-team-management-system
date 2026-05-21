<script>
    import Navbar from '../components/Navbar.svelte';
    import { navigate } from 'svelte-routing';

    const links = [
        {
            title: "Events",
            text: "View training sessions and matches",
            path: "/events"
        },
        {
            title: "Post board",
            text: "Read team news and comments",
            path: "/posts"
        },
        {
            title: "Match",
            text: "View upcoming matches and lineups",
            path: "/match"
        }
    ]
</script>

<Navbar />

<main class="dashboard">
    <section class="hero">
        <h1>Dashboard</h1>
         <p>Welcome to 'TIIF Matchday' for events, matchday squads and team updates.</p>
    </section>

     <section class="cards">
        {#each links as link}
            <article class="card">
                <h2>{link.title}</h2>
                <p>{link.text}</p>
                <button onclick={() => navigate(link.path)}>Go</button>
            </article>
        {/each}
    </section>

    <section class="socials">
        <h2>Follow TIIF</h2>

        <a href="https://www.instagram.com/tiif_fodbold/" target="_blank">
            Instagram
        </a>

        <a href="https://www.facebook.com/torslundeishojif" target="_blank">
            Facebook
        </a>
    </section>
</main>