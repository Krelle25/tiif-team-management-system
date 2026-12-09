<script>
    const date = new Date().getFullYear();
</script>

<footer>
    <p>TIIF Team Management System © {date}</p>

    <div class="socials">
        <a href="https://www.instagram.com/tiif_fodbold/" target="_blank">
            Instagram
        </a>

        <a
            href="https://www.facebook.com/torslundeishojif" target="_blank">
            Facebook
        </a>
    </div>
</footer>

<style>
    footer {
        margin-top: auto;
        padding: 1.5rem 2rem;
        border-top: 1px solid var(--border);
        color: var(--muted);
        font-size: 0.85rem;
        text-align: center;
    }

    a {
        color: var(--primary);
        text-decoration: none;
        font-weight: 500;
        transition: color 0.15s ease;
    }

    a:hover {
        color: var(--primary-light);
        text-decoration: underline;
    }

    .socials {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin-top: 0.5rem;
    }
</style>