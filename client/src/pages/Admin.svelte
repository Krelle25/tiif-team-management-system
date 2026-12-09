<script>
    import { onMount } from 'svelte';
    import Navbar from '../components/Navbar.svelte';
    import { currentUser } from '../stores/authStore.js';
    import toast from 'svelte-5-french-toast';
    import { getUsers, updateUserRole } from '../util/api/adminApi.js';

    let users = $state([]);

    // runs when the component is loaded in the browser
    onMount(async () => {
        try {
            users = await getUsers();
        } catch (error) {
            toast.error(error.message || "Could not load users")
        }
    });

    async function handleRoleChange(userId, role) {
        try {
            const updateUser = await updateUserRole(userId, role);
            
            users = users.map((user) => 
                user.id === userId ? updateUser : user
            );

            toast.success("Role updated");
        } catch (error) {
            toast.error(error.message || "Could not update role");
        }
    }
</script>

<Navbar />

{#if $currentUser.role !== 'admin'}
    <p>Access denied</p>
{:else}

    <h1>Admin Panel</h1>

    {#if users.length === 0}
        <p>No users found</p>
    {:else}
        <table>
            <thead>
                <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                </tr>
            </thead>

            <tbody>
                {#each users as user}
                    <tr>
                        <td>{user.username}</td>
                        <td>{user.email}</td>

                        <td>
                            <select
                                value={user.role}
                                onchange={(event) =>
                                    handleRoleChange(user.id, event.target.value)
                                }
                            >
                                <option value="player">Player</option>
                                <option value="coach">Coach</option>
                                <option value="admin">Admin</option>
                            </select>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}
{/if}


<style>
    h1 {
        margin-bottom: 1.5rem;
        color: var(--primary);
    }

    th {
        background: var(--primary);
        color: white;
    }

    select {
        max-width: 180px;
    }

    p {
        background: var(--surface);
        padding: 1rem;
        border-radius: var(--radius);
        box-shadow: var(--shadow);
    }
</style>
