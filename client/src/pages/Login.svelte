<script>
	import { login, signup } from '../util/api/authApi.js';
	import { currentUser } from '../stores/authStore.js';
	import { navigate } from 'svelte-routing';
	import toast from 'svelte-5-french-toast';

	let isFlipped = $state(false);

	let loginEmail = $state('');
	let loginPassword = $state('');

	let signupUsername = $state('');
	let signupEmail = $state('');
	let signupPassword = $state('');

	function flipCard() {
		isFlipped = !isFlipped;
	}

	async function handleLogin() {
		try {
			const data = await login(loginEmail, loginPassword);
			currentUser.set(data.user);

			toast.success("Logged in successfully");

			navigate('/dashboard');

			loginEmail = '';
			loginPassword = '';
		} catch (error) {
			toast.error(error.message || "Login failed");
		}
	}

	async function handleSignup() {
		try {
			const data = await signup(signupUsername, signupEmail, signupPassword);

            currentUser.set(data.user);
			toast.success("Account created | Welcome email sent");

			if (data.emailPreview) {
				console.log("Email preview: " + data.emailPreview);
			}

			signupUsername = '';
			signupEmail = '';
			signupPassword = '';

			isFlipped = false;
		} catch (error) {
			toast.error(error.message || "Signup failed");
		}
	}

	async function handleLoginSubmit(event) {
		event.preventDefault(); // prevents the page from refreshing when the form is submitted
		await handleLogin();
	}

	async function handleSignupSubmit(event) {
		event.preventDefault();
		await handleSignup();
	}
</script>

<div class="auth-page">
	<div class="flip-card">
		<div class:flipped={isFlipped} class="flip-card-inner">
			<section class="flip-card-face">
				<article>
					<h1>Login</h1>
					<p>Sign in to your account</p>

					<form onsubmit={handleLoginSubmit}>
						<label for="login-email">Email</label>
						<input
							id="login-email"
							type="email"
							placeholder="Email"
							bind:value={loginEmail}
							required
						/>

						<label for="login-password">Password</label>
						<input
							id="login-password"
							type="password"
							placeholder="Password"
							bind:value={loginPassword}
							required
						/>

						<button type="submit">Login</button>
					</form>

					<footer class="auth-footer">
						<button class="secondary outline" type="button" onclick={flipCard}>
							Create an account
						</button>
					</footer>
				</article>
			</section>

			<section class="flip-card-face flip-card-back">
				<article>
					<h1>Sign up</h1>
					<p>Create a new account</p>

					<form onsubmit={handleSignupSubmit}>
						<label for="signup-username">Username</label>
						<input
							id="signup-username"
							type="text"
							placeholder="Username"
							bind:value={signupUsername}
							required
						/>

						<label for="signup-email">Email</label>
						<input
							id="signup-email"
							type="email"
							placeholder="Email"
							bind:value={signupEmail}
							required
						/>

						<label for="signup-password">Password</label>
						<input
							id="signup-password"
							type="password"
							placeholder="Password"
							bind:value={signupPassword}
							required
						/>

						<button type="submit">Create account</button>
					</form>

					<footer class="auth-footer">
						<button class="secondary outline" type="button" onclick={flipCard}>
							Back to login
						</button>
					</footer>
				</article>
			</section>
		</div>
	</div>
</div>

<style>
/* centers the login card */
	.auth-page { 
		min-height: 100vh;
		display: grid;
		place-items: center;
		padding: 1rem;
	}
	
/* the outer container for the 3D flip effect */
	.flip-card {
		width: 100%;
		max-width: 420px;
		perspective: 1000px;
	}

/* handles the flip animation (login --> signup --> login) */
	.flip-card-inner {
		position: relative;
		width: 100%;
		min-height: 520px;
		transform-style: preserve-3d;
		transition: transform 0.5s ease;
	}

/* rotates the card when switching */
	.flip-card-inner.flipped {
		transform: rotateY(180deg);
	}

/* styling for both sides of the card */
	.flip-card-face {
		position: absolute;
		inset: 0;
		width: 100%;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}

/* rotates the signup side so it appears after flipping */
	.flip-card-back {
		transform: rotateY(180deg);
	}

/* removes default spacing from article */
	.flip-card-face > article {
		margin: 0;
	}

/* adds spacing above the footer */
	.auth-footer {
		margin-top: 1rem;
	}
</style>