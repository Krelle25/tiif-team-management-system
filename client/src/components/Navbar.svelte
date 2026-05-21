<script>
    import { logout } from "../util/api/authApi.js";
    import { navigate } from "svelte-routing";
    import { currentUser } from "../stores/authStore.js";
    import toast from 'svelte-5-french-toast';

    async function handleLogout() {
        try {
            await logout();
            currentUser.set(null);
            toast.success("Logged out succesfully");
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