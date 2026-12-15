<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { loginUser } from '../../lib/api';
  import { authStore } from '../../lib/stores/auth.svelte';

  let email = $state('');
  let password = $state('');
  let isLoading = $state(false);
  let errorMessage = $state('');

  let isRedirectedByGuard = $derived(page.url.searchParams.get('guard') === '1');

  async function handleLogin(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = '';

    if (!email.trim() || !password.trim()) {
      errorMessage = 'Email dan password wajib diisi.';
      return;
    }

    isLoading = true;
    try {
      const auth = await loginUser(email.trim(), password);
      authStore.login(auth.token, auth.user);
      goto('/');
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Login gagal.';
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="auth-card">
  <h1>Login Akun</h1>
  <p>Masuk ke Sistem Manajemen Data Buku</p>

  {#if isRedirectedByGuard && !errorMessage}
    <div class="alert-guard">
      Akses dibatasi oleh Route Guard. Silakan login terlebih dahulu untuk melanjutkan.
    </div>
  {/if}

  {#if errorMessage}
    <div class="alert-error">{errorMessage}</div>
  {/if}

  <form onsubmit={handleLogin}>
    <div class="form-group">
      <label for="email">Email</label>
      <input id="email" type="email" bind:value={email} placeholder="doohan@mail.com" />
    </div>

    <div class="form-group">
      <label for="password">Password</label>
      <input id="password" type="password" bind:value={password} placeholder="******" />
    </div>

    <button type="submit" disabled={isLoading}>
      {isLoading ? 'Memproses Login...' : 'Login'}
    </button>
  </form>

  <p class="switch-link">Belum punya akun? <a href="/register">Daftar di sini</a></p>
</div>

<style>
  .auth-card {
    max-width: 410px;
    margin: 2rem auto;
    background: #FFFFFF;
    border: 1px solid rgba(79, 24, 24, 0.16);
    border-top: 5px solid #FF5244;
    border-radius: 10px;
    padding: 1.75rem;
    box-shadow: 0 4px 12px rgba(79, 24, 24, 0.08);
  }
  h1 {
    margin: 0 0 0.25rem;
    font-size: 1.45rem;
    color: #4F1818;
  }
  p {
    margin: 0 0 1.15rem;
    color: rgba(79, 24, 24, 0.75);
    font-size: 0.9rem;
  }
  .alert-guard {
    background: #FEF1E4;
    border: 1px solid rgba(79, 24, 24, 0.3);
    border-left: 4px solid #4F1818;
    color: #4F1818;
    padding: 0.6rem 0.8rem;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 600;
    margin-bottom: 0.95rem;
  }
  .alert-error {
    background: #FFF6F5;
    border: 1px solid #FF5244;
    color: #FF5244;
    padding: 0.6rem 0.8rem;
    border-radius: 6px;
    font-size: 0.86rem;
    font-weight: 600;
    margin-bottom: 0.95rem;
  }
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-bottom: 0.95rem;
  }
  label {
    font-size: 0.88rem;
    font-weight: 600;
    color: #4F1818;
  }
  input {
    box-sizing: border-box;
    width: 100%;
    padding: 0.6rem 0.75rem;
    border: 1px solid rgba(79, 24, 24, 0.25);
    border-radius: 6px;
    color: #4F1818;
  }
  input:focus {
    outline: 2px solid #FF5244;
    border-color: #FF5244;
  }
  button {
    width: 100%;
    padding: 0.65rem;
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    border-radius: 6px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    margin-top: 0.25rem;
  }
  button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
  .switch-link {
    margin: 1.1rem 0 0;
    text-align: center;
    font-size: 0.88rem;
  }
  .switch-link a {
    color: #FF5244;
    font-weight: 600;
    text-decoration: none;
  }
</style>