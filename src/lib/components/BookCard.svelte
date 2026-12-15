<script lang="ts">
  import type { Book } from '../types';

  interface Props {
    book: Book;
    isAuthenticated: boolean;
    onEdit: (book: Book) => void;
    onDelete: (book: Book) => void;
  }

  // Menerima data dan callback fungsi dari komponen induk melalui $props()
  let { book, isAuthenticated, onEdit, onDelete }: Props = $props();
</script>

<article class="card">
  <div class="card-header">
    <span class="badge">{book.category}</span>
    <span class="stock" class:low={book.stock <= 3}>Stok: {book.stock}</span>
  </div>

  <h3>{book.title}</h3>
  <p class="meta">Penulis: <strong>{book.author}</strong> ({book.publishedYear})</p>
  <p class="desc">{book.description || 'Tidak ada deskripsi buku.'}</p>

  <div class="card-actions">
    <a href="/books/{book.id}" class="btn btn-detail">Detail</a>

    <!-- Conditional Rendering: tombol aksi hanya muncul jika user sudah login -->
    {#if isAuthenticated}
      <button type="button" class="btn btn-edit" onclick={() => onEdit(book)}>
        Edit
      </button>
      <button type="button" class="btn btn-delete" onclick={() => onDelete(book)}>
        Hapus
      </button>
    {/if}
  </div>
</article>

<style>
  .card {
    background: #FFFFFF;
    border: 1px solid rgba(79, 24, 24, 0.16);
    border-top: 4px solid #4F1818;
    border-radius: 10px;
    padding: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    box-shadow: 0 2px 6px rgba(79, 24, 24, 0.06);
  }
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .badge {
    background: #FEF1E4;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.22);
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
  }
  .stock {
    font-size: 0.82rem;
    font-weight: 600;
    color: #4F1818;
  }
  .stock.low {
    color: #FF5244;
  }
  h3 {
    margin: 0.25rem 0 0;
    font-size: 1.1rem;
    color: #4F1818;
  }
  .meta {
    margin: 0;
    font-size: 0.88rem;
    color: rgba(79, 24, 24, 0.78);
  }
  .desc {
    margin: 0.2rem 0 0.6rem;
    font-size: 0.9rem;
    color: rgba(79, 24, 24, 0.88);
    flex-grow: 1;
  }
  .card-actions {
    display: flex;
    gap: 0.5rem;
    border-top: 1px solid rgba(79, 24, 24, 0.12);
    padding-top: 0.75rem;
  }
  .btn {
    padding: 0.42rem 0.8rem;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 600;
    text-decoration: none;
    border: none;
    cursor: pointer;
  }
  .btn-detail {
    background: #FEF1E4;
    color: #4F1818;
    border: 1px solid rgba(79, 24, 24, 0.25);
  }
  .btn-edit {
    background: #4F1818;
    color: #FEF1E4;
  }
  .btn-delete {
    background: #FF5244;
    color: #FFFFFF;
  }
</style>