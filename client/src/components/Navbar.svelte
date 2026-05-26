<script>
    import { logout } from "../util/api/authApi.js";
    import { navigate } from "svelte-routing";
    import { currentUser } from "../stores/authStore.js";
    import toast from 'svelte-5-french-toast';

    async function handleLogout() {
        try {
            await logout();
            currentUser.set(null);
            toast.success("Logged out successfully");
            navigate('/');
        } catch (error) {
            toast.error(error.message || "Logout failed");
        }
    }
</script>

<nav class="navbar">
    <button class="brand" onclick={() => navigate("/dashboard")}>
        <img src="/tiif_logo.jpg" alt="TIIF Logo" />
        <span>TIIF Matchday</span>
    </button>

    <div class="links">
        <button onclick={() => navigate("/events")}>Events</button>
        <button onclick={() => navigate("/posts")}>Post board</button>
        <button onclick={() => navigate("/match")}>Match</button>

        {#if $currentUser.role === 'admin'}
            <button onclick={() => navigate("/admin")}>Admin</button>
        {/if}
    </div>

    <div class="user">
        <span>{$currentUser.username}</span>
        <button onclick={() => navigate("/profile")}>Profile</button>
        <button onclick={handleLogout}>Logout</button>
    </div>
</nav>

<style>
    .navbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.9rem 2rem;
        background: var(--primary);
        color: white;
        box-shadow: 0 2px 12px rgba(18, 45, 80, 0.25);
        position: sticky;
        top: 0;
        z-index: 100;
        margin-bottom: 1.5rem;
    }
    
    .brand {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        font-family: 'Barlow Condensed', Arial, sans-serif;
        font-size: 1.2rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        box-shadow: none;
        transform: none;
    }

    .brand:hover {
        background: none;
        box-shadow: none;
        transform: none;
    }

    .brand img {
        width: 42px;
        height: 42px;
        object-fit: contain;
        border-radius: 50%;
        background: white;
        padding: 2px;
    }

    .links,
    .user {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;
    }

    .navbar button {
        background: rgba(255, 255, 255, 0.12);
        color: white;
        font-size: 0.875rem;
        padding: 0.5rem 1rem;
        box-shadow: none;
        border: 1px solid transparent;
    }

    .navbar button:hover {
        background: rgba(255, 255, 255, 0.22);
        border-color: rgba(255, 255, 255, 0.2);
        box-shadow: none;
        transform: none;
    }
</style>