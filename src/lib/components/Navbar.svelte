<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { authStore } from '../stores/auth.svelte';

  interface Props {
    brandName?: string;
  }

  let { brandName = 'Sistem Manajemen Data Buku' }: Props = $props();

  function handleLogout() {
    authStore.logout();
    goto('/login');
  }
</script>

<nav class="navbar">
  <div class="nav-container">
    <a href="/" class="brand">{brandName}</a>

    <div class="nav-links">
      <a href="/" class:active={page.url.pathname === '/'}>Katalog Buku</a>

      {#if authStore.isAuthenticated}
        <a
          href="/profile"
          class="user-badge"
          class:active-badge={page.url.pathname === '/profile'}
        >
          Halo, {authStore.user?.name ?? 'User'}
        </a>
        <button type="button" class="btn-logout" onclick={handleLogout}>Logout</button>
      {:else}
        <a href="/login" class:active={page.url.pathname === '/login'}>Login</a>
        <a href="/register" class="btn-register">Register</a>
      {/if}
    </div>
  </div>
</nav>

<style>
  .navbar {
    background-color: #4F1818;
    color: #FEF1E4;
    padding: 0.95rem 1.5rem;
    box-shadow: 0 2px 8px rgba(79, 24, 24, 0.18);
  }
  .nav-container {
    max-width: 1100px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand {
    color: #FEF1E4;
    font-weight: 700;
    font-size: 1.15rem;
    text-decoration: none;
  }
  .nav-links {
    display: flex;
    align-items: center;
    gap: 1.1rem;
  }
  .nav-links a {
    color: rgba(254, 241, 228, 0.8);
    text-decoration: none;
    font-size: 0.95rem;
    padding-bottom: 0.15rem;
    border-bottom: 2px solid transparent;
  }
  .nav-links a:hover,
  .nav-links a.active {
    color: #FEF1E4;
    border-bottom-color: #FF5244;
  }
  .user-badge {
    font-size: 0.88rem !important;
    background: rgba(254, 241, 228, 0.14);
    padding: 0.34rem 0.8rem !important;
    border-radius: 999px;
    color: #FEF1E4 !important;
    border-bottom: none !important;
  }
  .user-badge.active-badge {
    background: rgba(255, 82, 68, 0.28);
    outline: 1px solid #FF5244;
  }
  .btn-register,
  .btn-logout {
    background-color: #FF5244;
    color: #FFFFFF !important;
    font-weight: 600;
    padding: 0.42rem 0.9rem !important;
    border-radius: 6px;
    border: none;
    cursor: pointer;
    font-size: 0.9rem;
  }
</style>