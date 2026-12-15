<script lang="ts">
  import { onMount } from 'svelte';
  import type { Book, BookPayload } from '../lib/types';
  import { getBooks, createBook, updateBook, deleteBook } from '../lib/api';
  import { authStore } from '../lib/stores/auth.svelte';
  import BookCard from '../lib/components/BookCard.svelte';
  import BookForm from '../lib/components/BookForm.svelte';

  let books = $state<Book[]>([]);
  let isLoading = $state(true);
  let isSubmitting = $state(false);
  let isDeleting = $state(false);
  let errorMessage = $state('');
  let actionInfo = $state('');

  let searchQuery = $state('');
  let selectedCategory = $state('Semua');
  let showForm = $state(false);
  let editingBook = $state<Book | null>(null);
  let deletingBook = $state<Book | null>(null);

  let categories = $derived(['Semua', ...new Set(books.map((b) => b.category))]);

  let filteredBooks = $derived(
    books.filter((book) => {
      const keyword = searchQuery.trim().toLowerCase();
      const matchKeyword =
        !keyword ||
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword) ||
        book.category.toLowerCase().includes(keyword);
      const matchCategory =
        selectedCategory === 'Semua' || book.category === selectedCategory;
      return matchKeyword && matchCategory;
    })
  );

  let totalBooks = $derived(filteredBooks.length);
  let totalStock = $derived(filteredBooks.reduce((sum, b) => sum + b.stock, 0));
  let lowStockCount = $derived(filteredBooks.filter((b) => b.stock <= 3).length);

  // READ: Memuat seluruh data buku dari REST API backend
  async function loadBooks() {
    isLoading = true;
    errorMessage = '';
    try {
      books = await getBooks();
    } catch (err) {
      errorMessage =
        err instanceof Error
          ? `${err.message}. Pastikan server backend berjalan di http://localhost:5000.`
          : 'Gagal memuat data buku dari server.';
    } finally {
      isLoading = false;
    }
  }

  onMount(() => {
    loadBooks();
  });

  function openCreateForm() {
    editingBook = null;
    showForm = true;
  }

  function handleEdit(book: Book) {
    editingBook = book;
    showForm = true;
  }

  // CREATE & UPDATE: Menyimpan data buku baru atau memperbarui data buku ke server
  async function handleSaveForm(payload: BookPayload) {
    if (!authStore.token) return;
    isSubmitting = true;
    errorMessage = '';

    try {
      if (editingBook) {
        const updated = await updateBook(editingBook.id, payload, authStore.token);
        books = books.map((b) => (b.id === editingBook!.id ? updated : b));
        actionInfo = `Data buku "${updated.title}" berhasil diperbarui (PUT).`;
      } else {
        const created = await createBook(payload, authStore.token);
        books = [created, ...books];
        actionInfo = `Buku baru "${created.title}" berhasil ditambahkan ke database (POST).`;
      }
      showForm = false;
      editingBook = null;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Gagal menyimpan data buku.';
    } finally {
      isSubmitting = false;
    }
  }

  // Membuka dialog konfirmasi sebelum menghapus buku
  function requestDelete(book: Book) {
    deletingBook = book;
  }

  // DELETE: Menghapus data buku dari database setelah dikonfirmasi
  async function confirmDelete() {
    if (!deletingBook || !authStore.token) return;
    isDeleting = true;
    errorMessage = '';

    try {
      await deleteBook(deletingBook.id, authStore.token);
      books = books.filter((b) => b.id !== deletingBook!.id);
      actionInfo = `Buku "${deletingBook.title}" berhasil dihapus dari database (DELETE).`;
      deletingBook = null;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Gagal menghapus buku.';
    } finally {
      isDeleting = false;
    }
  }
</script>

<header class="page-header">
  <div>
    <h1>Katalog & Manajemen Data Buku</h1>
  </div>

  <div class="header-actions">
    <button type="button" class="btn-refresh" onclick={loadBooks} disabled={isLoading}>
      Muat Ulang
    </button>
    {#if authStore.isAuthenticated}
      <button type="button" class="btn-add" onclick={openCreateForm}>
        + Tambah Buku
      </button>
    {/if}
  </div>
</header>

<section class="stats-grid">
  <div class="stat-card">
    <span>Total Judul Buku</span>
    <strong>{totalBooks}</strong>
  </div>
  <div class="stat-card">
    <span>Total Stok Tersedia</span>
    <strong>{totalStock}</strong>
  </div>
  <div class="stat-card accent-card">
    <span>Stok Menipis (&le; 3)</span>
    <strong>{lowStockCount}</strong>
  </div>
</section>

<section class="toolbar">
  <input
    type="text"
    placeholder="Cari judul buku, penulis, atau kategori..."
    bind:value={searchQuery}
  />
  <select bind:value={selectedCategory}>
    {#each categories as cat}
      <option value={cat}>{cat}</option>
    {/each}
  </select>
</section>

{#if errorMessage}
  <div class="error-banner">
    <span>{errorMessage}</span>
    <button type="button" onclick={() => (errorMessage = '')}>Tutup</button>
  </div>
{/if}

{#if actionInfo}
  <div class="info-banner">
    <span>{actionInfo}</span>
    <button type="button" onclick={() => (actionInfo = '')}>Tutup</button>
  </div>
{/if}

{#if isLoading}
  <div class="empty-box">Memuat data buku dari server backend...</div>
{:else if filteredBooks.length === 0}
  <div class="empty-box">
    Data buku kosong atau tidak sesuai dengan kata kunci pencarian.
  </div>
{:else}
  <section class="book-grid">
    {#each filteredBooks as book (book.id)}
      <BookCard
        {book}
        isAuthenticated={authStore.isAuthenticated}
        onEdit={handleEdit}
        onDelete={requestDelete}
      />
    {/each}
  </section>
{/if}

{#if showForm}
  <BookForm
    initialData={editingBook}
    {isSubmitting}
    onSubmit={handleSaveForm}
    onCancel={() => {
      showForm = false;
      editingBook = null;
    }}
  />
{/if}

{#if deletingBook}
  <div class="modal-backdrop">
    <div class="confirm-box">
      <h3>Konfirmasi Hapus Buku</h3>
      <p>
        Apakah Anda yakin ingin menghapus buku <strong>"{deletingBook.title}"</strong>
        karya {deletingBook.author}? Tindakan ini akan menghapus data secara permanen di server.
      </p>
      <div class="confirm-actions">
        <button
          type="button"
          class="btn-cancel"
          onclick={() => (deletingBook = null)}
          disabled={isDeleting}
        >
          Batal
        </button>
        <button
          type="button"
          class="btn-confirm-delete"
          onclick={confirmDelete}
          disabled={isDeleting}
        >
          {isDeleting ? 'Menghapus...' : 'Ya, Hapus Buku'}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }
  .page-header h1 {
    margin: 0;
    font-size: 1.5rem;
    color: #4F1818;
  }
  /* .page-header p {
    margin: 0.3rem 0 0;
    color: rgba(79, 24, 24, 0.78);
    font-size: 0.92rem;
  } */
  .header-actions {
    display: flex;
    gap: 0.6rem;
  }
  .btn-refresh {
    background: #FFFFFF;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.25);
    padding: 0.55rem 0.95rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-add {
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    padding: 0.55rem 1rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.85rem;
    margin-bottom: 1.25rem;
  }
  .stat-card {
    background: #FFFFFF;
    border: 1px solid rgba(79, 24, 24, 0.15);
    border-top: 4px solid #4F1818;
    border-radius: 8px;
    padding: 0.95rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .stat-card.accent-card {
    border-top-color: #FF5244;
  }
  .stat-card span {
    font-size: 0.82rem;
    color: rgba(79, 24, 24, 0.72);
  }
  .stat-card strong {
    font-size: 1.45rem;
    color: #4F1818;
  }
  .toolbar {
    display: flex;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  .toolbar input,
  .toolbar select {
    padding: 0.65rem 0.9rem;
    border: 1px solid rgba(79, 24, 24, 0.25);
    border-radius: 8px;
    background: #FFFFFF;
    color: #4F1818;
  }
  .toolbar input {
    flex: 1;
  }
  .error-banner,
  .info-banner {
    background: #FFFFFF;
    border: 1px solid rgba(255, 82, 68, 0.45);
    border-left: 5px solid #FF5244;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #4F1818;
  }
  .error-banner button,
  .info-banner button {
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    padding: 0.3rem 0.65rem;
    border-radius: 5px;
    cursor: pointer;
  }
  .empty-box {
    background: #FFFFFF;
    border: 1px dashed rgba(79, 24, 24, 0.3);
    border-radius: 10px;
    padding: 2rem;
    text-align: center;
    color: rgba(79, 24, 24, 0.75);
  }
  .book-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 1rem;
  }
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(79, 24, 24, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    z-index: 60;
  }
  .confirm-box {
    box-sizing: border-box;
    background: #FFFFFF;
    border-top: 5px solid #FF5244;
    width: 100%;
    max-width: 440px;
    border-radius: 10px;
    padding: 1.5rem;
    box-shadow: 0 10px 25px rgba(79, 24, 24, 0.25);
  }
  .confirm-box h3 {
    margin: 0 0 0.6rem;
    font-size: 1.2rem;
    color: #4F1818;
  }
  .confirm-box p {
    margin: 0 0 1.25rem;
    font-size: 0.92rem;
    line-height: 1.5;
    color: rgba(79, 24, 24, 0.85);
  }
  .confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.65rem;
  }
  .btn-cancel {
    background: #FEF1E4;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.25);
    padding: 0.55rem 1rem;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-confirm-delete {
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    padding: 0.55rem 1.1rem;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-confirm-delete:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
</style>