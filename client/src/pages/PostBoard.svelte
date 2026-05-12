<script>
    import { onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { createPost, getPosts } from "../util/fetchApi.js";
    import { currentUser } from "../stores/authStore.js";
    import toast from "svelte-5-french-toast";

    import { socket } from "../util/socket.js";

    let { navigate } = $props();

    let posts = $state([]);

    let title = $state('');
    let content = $state('');

    onMount(async () => {
        try {
            posts = await getPosts();
        } catch (error) {
            console.log(error);
            posts = [];
        }

        socket.on("post-created", (newPost) => {
            posts = [newPost, ...posts];
        });

        return () => {
            socket.off("post-created")
        };
    });

    async function handleCreatePost(event) {
        event.preventDefault();

        try {
            await createPost({ title, content });

            title = '';
            content = '';

            toast.success("Post created");
        } catch (error) {
            toast.error(error.message || "Could not create post");
        }
    }
</script>

<Navbar {navigate} />

<h1>Post Board</h1>

{#if posts.length === 0}
    <p>No posts yet</p>
{:else}
    {#each posts as post}
        <article>
            <h2>{post.title}</h2>
            <p>{post.content}</p>
            <small>
                Posted by: {post.username ?? 'Unknown'} -
                {new Date(post.created_at).toLocaleString('da-DK', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                })};
            </small>
            
        </article>
    {/each}
{/if}

{#if $currentUser.role === 'admin' || $currentUser.role === 'coach'}
<h2 class="post-create">Create a post</h2>

    <form onsubmit={handleCreatePost}>
        <label for="post-title">Title</label>
        <input
            id="post-title"
            type="text"
            placeholder="Training update"
            bind:value={title}
            required
        />

        <label for="post-content">Content</label>
        <input
            id="post-content"
            type="text"
            placeholder="Team dinner at 8"
            bind:value={content}
            required
        />
        <button type="submit">Create post</button>
    </form>
{/if}