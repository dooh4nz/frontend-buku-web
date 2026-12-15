<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import Navbar from '../lib/components/Navbar.svelte';
  import { authStore } from '../lib/stores/auth.svelte';

  let { children } = $props();

  const protectedRoutes = ['/profile'];
  const guestOnlyRoutes = ['/login', '/register'];

  $effect(() => {
    if (typeof window === 'undefined') return;

    const currentPath = page.url.pathname;
    const isSessionValid = authStore.checkSession();

    // Route Guard: Blokir akses ke halaman terproteksi jika belum login
    if (!isSessionValid && protectedRoutes.some((route) => currentPath.startsWith(route))) {
      goto('/login?guard=1');
      return;
    }

    // Route Guard: Arahkan ke halaman utama jika sudah login namun membuka /login atau /register
    if (isSessionValid && guestOnlyRoutes.includes(currentPath)) {
      goto('/');
    }
  });
</script>

<div class="app-shell">
  <Navbar />
  <main class="main-content">
    {@render children()}
  </main>
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background-color: #FEF1E4;
    color: #4F1818;
  }
  .app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  .main-content {
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 1.5rem 1.25rem 3rem;
    box-sizing: border-box;
  }
</style>