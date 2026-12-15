<script lang="ts">
  import { page } from '$app/state';
  import type { Book } from '../../../lib/types';
  import { getBookById } from '../../../lib/api';

  let book = $state<Book | null>(null);
  let isLoading = $state(true);
  let errorMessage = $state('');

  $effect(() => {
    const id = Number(page.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      errorMessage = 'ID buku tidak valid.';
      isLoading = false;
      return;
    }

    isLoading = true;
    errorMessage = '';
    getBookById(id)
      .then((data) => {
        book = data;
      })
      .catch((err) => {
        book = null;
        errorMessage = err instanceof Error ? err.message : 'Data buku tidak ditemukan.';
      })
      .finally(() => {
        isLoading = false;
      });
  });
</script>

<a href="/" class="back-link">&larr; Kembali ke Katalog Buku</a>

{#if isLoading}
  <div class="not-found">Memuat detail buku dari server...</div>
{:else if book}
  <section class="detail-card">
    <div class="detail-top">
      <span class="badge">{book.category}</span>
      <span class="id-label">ID Buku: #{book.id}</span>
    </div>

    <h1>{book.title}</h1>

    <div class="meta-grid">
      <div class="meta-item">
        <span>Penulis</span>
        <strong>{book.author}</strong>
      </div>
      <div class="meta-item">
        <span>Tahun Terbit</span>
        <strong>{book.publishedYear}</strong>
      </div>
      <div class="meta-item">
        <span>Stok Tersedia</span>
        <strong>{book.stock} eksemplar</strong>
      </div>
    </div>

    <div class="desc-box">
      <h3>Deskripsi Buku</h3>
      <p>{book.description || 'Tidak ada deskripsi tambahan untuk buku ini.'}</p>
    </div>
  </section>
{:else}
  <div class="not-found">
    <h2>Data Buku Tidak Ditemukan</h2>
    <p>{errorMessage}</p>
  </div>
{/if}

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
  .detail-card {
    background: #FFFFFF;
    border: 1px solid rgba(79, 24, 24, 0.16);
    border-top: 5px solid #FF5244;
    border-radius: 10px;
    padding: 1.75rem;
    box-shadow: 0 2px 8px rgba(79, 24, 24, 0.06);
  }
  .detail-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
  }
  .badge {
    background: #FEF1E4;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.25);
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    font-size: 0.82rem;
    font-weight: 600;
  }
  .id-label {
    font-size: 0.85rem;
    color: rgba(79, 24, 24, 0.65);
    font-weight: 600;
  }
  h1 {
    margin: 0 0 1.25rem;
    font-size: 1.65rem;
    color: #4F1818;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.85rem;
    margin-bottom: 1.25rem;
  }
  .meta-item {
    background: #FEF1E4;
    border-radius: 8px;
    padding: 0.85rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .meta-item span {
    font-size: 0.8rem;
    color: rgba(79, 24, 24, 0.72);
  }
  .meta-item strong {
    font-size: 1rem;
    color: #4F1818;
  }
  .desc-box {
    border-top: 1px solid rgba(79, 24, 24, 0.12);
    padding-top: 1rem;
  }
  .desc-box h3 {
    margin: 0 0 0.4rem;
    font-size: 1rem;
    color: #4F1818;
  }
  .desc-box p {
    margin: 0;
    color: rgba(79, 24, 24, 0.85);
    line-height: 1.55;
  }
  .not-found {
    background: #FFFFFF;
    border: 1px solid rgba(255, 82, 68, 0.4);
    border-left: 5px solid #FF5244;
    border-radius: 10px;
    padding: 1.5rem;
    color: #4F1818;
  }
</style>