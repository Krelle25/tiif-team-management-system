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
        <h2>Follow TIIF on Social Media</h2>

        <a href="https://www.instagram.com/tiif_fodbold/" target="_blank">
            Instagram
        </a>

        <a href="https://www.facebook.com/torslundeishojif" target="_blank">
            Facebook
        </a>
    </section>
</main>


<style>
    .dashboard {
        display: grid;
        gap: 1.5rem;
    }

    .hero {
        background: var(--primary);
        color: white;
        border-radius: 18px;
        padding: 2rem;
        box-shadow: var(--shadow);
    }

    .hero h1 {
        margin: 0 0 0.5rem;
        font-size: 2rem;
    }

    .hero p {
        margin: 0;
        max-width: 650px;
        color: rgba(255, 255, 255, 0.9);
    }

    .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1rem;
    }

    .card {
        display: grid;
        gap: 0.75rem;
    }

    .card h2 {
        margin: 0;
        color: var(--primary);
    }

    .card p {
        margin: 0;
        color: var(--muted);
    }

    .card button {
        width: fit-content;
        margin-top: 0.5rem;
    }

    .socials {
        background: var(--surface);
        border-radius: 14px;
        padding: 1.25rem;
        box-shadow: var(--shadow);
    }

    .socials h2 {
        margin-top: 0;
        color: var(--primary);
    }

    .socials a {
        display: inline-block;
        margin-right: 1rem;
        color: var(--primary);
        font-weight: 700;
        text-decoration: none;
    }

    .socials a:hover {
        text-decoration: underline;
    }
</style>
