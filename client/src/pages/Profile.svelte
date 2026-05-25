<script>
    import {onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { getProfile } from "../util/api/profileApi.js";
    import toast from "svelte-5-french-toast";

    let profile = $state(null);

    onMount(async () => {
        try {
            profile = await getProfile();
        } catch (error) {
            toast.error(error.message || "Could not load profile")
        }
    });
</script>

<Navbar />

<h1>Profile</h1>

{#if !profile}
    <p>Loading profile...</p>
{:else}
    <section>
        <p><strong>Username:</strong> {profile.username}</p>
        <p><strong>Email:</strong> {profile.email}</p>
        <p><strong>Role:</strong> {profile.role}</p>

        <p>
            <strong>Member since:</strong>
            {new Date(profile.created_at).toLocaleDateString('da-DK', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })};
        </p>
    </section>
{/if}


<style>
    section {
        max-width: 520px;
        background: var(--surface);
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: var(--shadow);
        border-top: 5px solid var(--primary);
    }

    p {
        margin: 0.8rem 0;
    }

    h1 {
        color: var(--primary);
    }

    strong {
        color: var(--primary);
    }
</style>