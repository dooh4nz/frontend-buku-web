<script lang="ts">
  import { goto } from '$app/navigation';
  import { authStore } from '../../lib/stores/auth.svelte';

  let maskedToken = $derived(
    authStore.token
      ? `${authStore.token.slice(0, 22)}...${authStore.token.slice(-12)}`
      : '-'
  );

  function handleLogout() {
    authStore.logout();
    goto('/login');
  }
</script>

<a href="/" class="back-link">&larr; Kembali ke Katalog Buku</a>

<section class="profile-card">
  <div class="profile-header">
    <div>
      <span class="badge">Halaman Terproteksi (Route Guard)</span>
      <h1>Profil & Informasi Sesi Akun</h1>
    </div>
    <button type="button" class="btn-logout-large" onclick={handleLogout}>
      Logout dari Sesi
    </button>
  </div>

  <div class="info-grid">
    <div class="info-box">
      <span>Nama Pengguna</span>
      <strong>{authStore.user?.name ?? '-'}</strong>
    </div>
    <div class="info-box">
      <span>Email Terdaftar</span>
      <strong>{authStore.user?.email ?? '-'}</strong>
    </div>
    <div class="info-box">
      <span>Status Autentikasi</span>
      <strong class="status-ok">Aktif (JWT Valid)</strong>
    </div>
  </div>

  <div class="token-box">
    <span class="token-label">Token JWT Tersimpan (localStorage)</span>
    <code>{maskedToken}</code>
  </div>
</section>

<style>
  .back-link {
    display: inline-block;
    margin-bottom: 1rem;
    color: #4F1818;
    text-decoration: none;
    font-weight: 600;
  }
  .back-link:hover {
    color: #FF5244;
  }
  .profile-card {
    background: #FFFFFF;
    border: 1px solid rgba(79, 24, 24, 0.16);
    border-top: 5px solid #4F1818;
    border-radius: 10px;
    padding: 1.75rem;
    box-shadow: 0 2px 8px rgba(79, 24, 24, 0.06);
  }
  .profile-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1.35rem;
  }
  .badge {
    display: inline-block;
    background: #FEF1E4;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.25);
    padding: 0.22rem 0.7rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    margin-bottom: 0.45rem;
  }
  h1 {
    margin: 0;
    font-size: 1.5rem;
    color: #4F1818;
  }
  .btn-logout-large {
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    padding: 0.6rem 1.15rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }
  .info-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.85rem;
    margin-bottom: 1.25rem;
  }
  .info-box {
    background: #FEF1E4;
    border-radius: 8px;
    padding: 0.9rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .info-box span {
    font-size: 0.8rem;
    color: rgba(79, 24, 24, 0.72);
  }
  .info-box strong {
    font-size: 1rem;
    color: #4F1818;
  }
  .status-ok {
    color: #FF5244 !important;
  }
  .token-box {
    background: #FEF1E4;
    border: 1px dashed rgba(79, 24, 24, 0.3);
    border-radius: 8px;
    padding: 0.85rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  .token-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: rgba(79, 24, 24, 0.75);
  }
  code {
    font-size: 0.88rem;
    color: #4F1818;
    word-break: break-all;
  }
</style>