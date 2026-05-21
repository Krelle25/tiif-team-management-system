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
    margin-top: 4rem;
    padding: 1rem;
    text-align: center;
    border-top: 1px solid #ccc;
}

.socials {
    display: flex;
    justify-content: center;
    gap: 1rem;
    margin-top: 0.5rem;
}

.socials a {
    text-decoration: none;
}
</style>