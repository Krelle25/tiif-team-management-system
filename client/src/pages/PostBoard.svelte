<script>
    import { onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { createComment, createPost, getPosts, updatePost, deletePost } from "../util/api/postApi.js";
    import { currentUser } from "../stores/authStore.js";
    import toast from "svelte-5-french-toast";

    import { socket } from "../util/socket.js";

    let posts = $state([]);

    let title = $state('');
    let content = $state('');

    let commentInputs = $state({});

    let editingPostId = $state(null);
    let editTitle = $state('');
    let editContent = $state('');

    onMount(async () => {
        try {
            posts = await getPosts();
        } catch (error) {
            toast.error(error.message || "Could not load posts");
        }

        socket.on("post-created", (newPost) => {
            posts = [newPost, ...posts];
        });

        socket.on("comment-created", (newComment) => {
            posts = posts.map((post) => {
                if (post.id === newComment.post_id) {
                    return {
                        ...post,
                        comments: [...(post.comments || []), newComment]
                    };
                }

                return post;
            });
        });

        return () => {
            socket.off("post-created")
            socket.off("comment-created")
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

    async function handleComment(postId) {

        try {
            await createComment(postId, commentInputs[postId]);

            commentInputs[postId] = '';

            toast.success("Comment created");
        } catch (error) {
            toast.error(error.message || "Could not comment on post")
        }
    }

    function startEdit(post) {
        editingPostId = post.id;
        editTitle = post.title;
        editContent = post.content;
    }

    async function handleUpdatePost(event) {
        event.preventDefault();

        try {
            const updatedPost = await updatePost(editingPostId, {
                title: editTitle,
                content: editContent
            });

            posts = posts.map((post) =>
                post.id === editingPostId ?
                {
                    ...updatedPost,
                    comments: post.comments
                }
                : post
            );

            editingPostId = null;

            toast.success("Post updated");
        } catch (error) {
            console.log(error.message || "Could not update post");
        }
    }

    async function handleDeletePost(postId) {
        await deletePost(postId);
        posts = posts.filter((post) => post.id !== postId);
        toast.success("Post deleted");
    }

</script>

<Navbar />

<h1>Post Board</h1>

{#if posts.length === 0}
    <p>No posts yet</p>
{:else}
    {#each posts as post}
        <article>
            <h2>{post.title}</h2>
            <p>{post.content}</p>
            <p>
                Posted by: {post.username ?? 'Unknown'} -
                {new Date(post.created_at).toLocaleString('da-DK', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                })};
            </p>

            {#if $currentUser.role === 'admin' || $currentUser.role === 'coach'}
                <button onclick={() => startEdit(post)}>Edit</button>
                <button onclick={() => handleDeletePost(post.id)}>Delete</button>
            {/if}

            {#if editingPostId === post.id}
                <form onsubmit={handleUpdatePost}>
                    <label for={"edit-title-" + post.id}>Title</label>
                    <input
                        id={"edit-title-" + post.id}
                        type="text"
                        bind:value={editTitle}
                        required
                    />

                    <label for={"edit-content-" + post.id}>Content</label>
                    <input
                        id={"edit-content-" + post.id}
                        type="text"
                        bind:value={editContent}
                        required
                    />

                    <button type="submit">Save changes</button>
                    <button type="button" onclick={() => editingPostId = null}>Cancel</button>
                </form>
            {/if}

            {#if post.comments}
                {#each post.comments as comment}
                    <small>{comment.username}: {comment.content} - {new Date(comment.created_at).toLocaleString('da-DK', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}
                    </small>
                {/each}
            {/if}

            <input
                type="text"
                placeholder="Write a comment"
                bind:value={commentInputs[post.id]}
            />
                
                <button onclick={() => handleComment(post.id)}>
                    Comment
                </button>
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


<style>
    h1,
    .post-create {
        color: var(--primary);
    }

    article {
        display: grid;
        gap: 0.75rem;
    }

    article h2 {
        margin: 0;
        color: var(--primary);
    }

    article p {
        margin: 0;
    }

    small {
        display: block;
        background: var(--background);
        border-left: 3px solid var(--primary);
        padding: 0.55rem 0.75rem;
        border-radius: 8px;
        margin: 0.35rem 0;
    }

    article > button,
    article form button {
        width: fit-content;
        margin-right: 0.5rem;
    }

    article > input {
        margin-top: 0.5rem;
    }

    form {
        max-width: 560px;
        background: var(--surface);
        border-radius: 14px;
        padding: 1.25rem;
        box-shadow: var(--shadow);
    }

    label {
        font-weight: 700;
        color: var(--primary);
    }
</style>