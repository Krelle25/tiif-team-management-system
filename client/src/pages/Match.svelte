<script>
    import { onMount } from "svelte";
    import Navbar from "../components/Navbar.svelte";
    import { currentUser } from "../stores/authStore.js";
    import toast from 'svelte-5-french-toast';
    import { getMatches, getLineup, getAvailablePlayers, saveLineupPlayer} from '../util/api/matchApi.js';


    let matches = $state([]);
    let selectedMatch = $state(null);
    let lineup = $state([]);
    let availablePlayers = $state([]);

    let userId = $state('');
    let position = $state('');
    let squadRole = $state('starter');

    onMount (async () => {
        try {
            matches = await getMatches();
        } catch (error) {
            toast.error(error.message || "Could not load macthes");
        }
    });

    async function selectMatch(match) {
        selectedMatch = match;

        lineup = await getLineup(match.id);

        if ($currentUser.role === 'admin' || $currentUser.role === 'coach') {
            availablePlayers = await getAvailablePlayers(match.id);
        }
    }

    async function handleSaveLineup(event) {
        event.preventDefault();

        try {
            await saveLineupPlayer(selectedMatch.id, {
                userId,
                position,
                squadRole
            });

            lineup = await getLineup(selectedMatch.id);

            userId = '';
            position = '';
            squadRole = 'starter';

            toast.success("Lineup updated");
        } catch (error) {
            console.log(error.message || "Could not update lineup")
        }
    }
</script>

<Navbar />

<h1>Matches</h1>

{#if matches.length === 0}
    <p>No upcoming matches</p>
{:else}
    {#each matches as match}
        <article>
            <h2>{match.title}</h2>
            <h2>{match.description}</h2>
            <p>
                {new Date(match.event_date).toLocaleString('da-DK', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit'
                    })
                }
            </p>

            <button onclick={() => selectMatch(match)}>
                View lineup
            </button>
        </article>
    {/each}
{/if}

{#if selectedMatch}
    <section>
        <h2>Lineup for {selectedMatch.title}</h2>

        <div class="pitch">

            <div class="row forwards">
                {#each lineup.filter((player) =>
                    player.squad_role === 'starter' &&
                    ['LW', 'ST', 'RW'].includes(player.position)
                ) as player}
                    <div class="player-card">
                        <strong>{player.position}</strong>
                        <p>{player.username}</p>
                    </div>
                {/each}
            </div>

            <div class="row midfielders">
                {#each lineup.filter((player) =>
                    player.squad_role === 'starter' &&
                    ['CM', 'CAM', 'CDM'].includes(player.position)
                ) as player}
                    <div class="player-card">
                        <strong>{player.position}</strong>
                        <p>{player.username}</p>
                    </div>
                {/each}
            </div>

            <div class="row defenders">
                {#each lineup.filter((player) =>
                    player.squad_role === 'starter' &&
                    ['LB', 'CB', 'RB'].includes(player.position)
                ) as player}
                    <div class="player-card">
                        <strong>{player.position}</strong>
                        <p>{player.username}</p>
                    </div>
                {/each}
            </div>

            <div class="row goalkeeper">
                {#each lineup.filter((player) => player.squad_role === 'starter' && player.position === 'GK') as player}
                    <div class="player-card">
                        <strong>{player.position}</strong>
                        <p>{player.username}</p>
                    </div>
                {/each}
            </div>
        </div>

        <h3>Substitutes</h3>
        {#each lineup.filter((player) => player.squad_role === 'substitute') as player}
            <p>{player.username}</p>
        {/each}

        {#if $currentUser.role === 'admin' || $currentUser.role === 'coach'}
            <h3>Add player to lineup</h3>

            <form onsubmit={handleSaveLineup}>
                <label for="lineup-player">Player</label>
                <select id="lineup-player" bind:value={userId} required>
                    <option value="">Choose player</option>
                    {#each availablePlayers as player}
                        <option value={player.id}>{player.username}</option>
                    {/each}
                </select>

                <label for="lineup-position">Position</label>
                <input
                    id="lineup-position"
                    type="text"
                    placeholder="GK, CB, CM, ST"
                    bind:value={position}
                    required
                />

                <label for="squad-role">Squad role</label>
                <select id="squad-role" bind:value={squadRole}>
                    <option value="starter">Starter</option>
                    <option value="substitute">Substitute</option>
                </select>

                <button type="submit">Save player</button>
            </form>
        {/if}
    </section>
{/if}


<style>
    h1,
    h2,
    h3 {
        color: var(--primary);
    }

    article {
        display: grid;
        gap: 0.6rem;
    }

    article h2 {
        margin: 0;
    }

    article p {
        margin: 0;
        color: var(--muted);
    }

    section {
        margin-top: 2rem;
        background: var(--surface);
        border-radius: 18px;
        padding: 1.5rem;
        box-shadow: var(--shadow);
    }

    .pitch {
        position: relative;
        background: linear-gradient(180deg, #1f7a3a, #14632e);
        border: 3px solid rgba(255, 255, 255, 0.7);
        border-radius: 18px;
        padding: 2rem;
        margin: 1.5rem 0;
        display: flex;
        flex-direction: column;
        gap: 2.5rem;
        min-height: 560px;
        overflow: hidden;
    }

    .pitch::before {
        content: "";
        position: absolute;
        inset: 50% 0 auto;
        border-top: 2px solid rgba(255, 255, 255, 0.45);
    }

    .row {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: center;
        gap: 1.5rem;
        flex-wrap: wrap;
    }

    .goalkeeper {
        margin-top: auto;
    }

    .player-card {
        background: white;
        border-radius: 12px;
        padding: 0.85rem 1rem;
        min-width: 105px;
        text-align: center;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.18);
    }

    .player-card strong {
        color: var(--primary);
        display: block;
    }

    .player-card p {
        margin: 0.25rem 0 0;
        color: var(--text);
        font-weight: 700;
    }

    form {
        max-width: 520px;
        background: var(--background);
        border-radius: 14px;
        padding: 1.25rem;
        border: 1px solid var(--border);
    }

    label {
        font-weight: 700;
        color: var(--primary);
    }
</style>
