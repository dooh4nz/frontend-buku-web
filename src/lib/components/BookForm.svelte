<script lang="ts">
  import type { Book, BookPayload } from '../types';

  interface Props {
    initialData?: Book | null;
    isSubmitting?: boolean;
    onSubmit: (payload: BookPayload) => void | Promise<void>;
    onCancel: () => void;
  }

  let { initialData = null, isSubmitting = false, onSubmit, onCancel }: Props = $props();

  let title = $state('');
  let author = $state('');
  let category = $state('');
  let publishedYear = $state<number>(new Date().getFullYear());
  let stock = $state<number>(1);
  let description = $state('');

  let fieldErrors = $state<Record<string, string>>({});

  // Mengisi form otomatis saat mode Edit atau mengosongkan saat mode Tambah
  $effect(() => {
    title = initialData?.title ?? '';
    author = initialData?.author ?? '';
    category = initialData?.category ?? '';
    publishedYear = initialData?.publishedYear ?? new Date().getFullYear();
    stock = initialData?.stock ?? 1;
    description = initialData?.description ?? '';
    fieldErrors = {};
  });

  // Validasi sisi klien sebelum form dikirim
  function validateForm(): boolean {
    const errors: Record<string, string> = {};
    const currentYear = new Date().getFullYear();

    if (title.trim().length < 2) {
      errors.title = 'Judul buku wajib diisi minimal 2 karakter.';
    }
    if (author.trim().length < 2) {
      errors.author = 'Nama penulis wajib diisi minimal 2 karakter.';
    }
    if (category.trim().length < 2) {
      errors.category = 'Kategori buku wajib diisi minimal 2 karakter.';
    }
    if (
      !Number.isInteger(Number(publishedYear)) ||
      Number(publishedYear) < 1900 ||
      Number(publishedYear) > currentYear
    ) {
      errors.publishedYear = `Tahun terbit harus antara 1900 sampai ${currentYear}.`;
    }
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      errors.stock = 'Stok buku tidak boleh bernilai negatif.';
    }

    fieldErrors = errors;
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!validateForm()) return;

    await onSubmit({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      publishedYear: Number(publishedYear),
      stock: Number(stock),
      description: description.trim() || undefined
    });
  }
</script>

<div class="modal-backdrop">
  <div class="modal-box">
    <h2>{initialData ? 'Edit Data Buku' : 'Tambah Buku Baru'}</h2>

    <form onsubmit={handleSubmit} novalidate>
      <div class="form-group">
        <label for="title">Judul Buku</label>
        <input
          id="title"
          type="text"
          class:invalid={Boolean(fieldErrors.title)}
          bind:value={title}
          placeholder="Contoh: Clean Architecture"
        />
        {#if fieldErrors.title}
          <small class="err">{fieldErrors.title}</small>
        {/if}
      </div>

      <div class="form-group">
        <label for="author">Penulis</label>
        <input
          id="author"
          type="text"
          class:invalid={Boolean(fieldErrors.author)}
          bind:value={author}
          placeholder="Contoh: Robert C. Martin"
        />
        {#if fieldErrors.author}
          <small class="err">{fieldErrors.author}</small>
        {/if}
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="category">Kategori</label>
          <input
            id="category"
            type="text"
            class:invalid={Boolean(fieldErrors.category)}
            bind:value={category}
            placeholder="Pemrograman"
          />
          {#if fieldErrors.category}
            <small class="err">{fieldErrors.category}</small>
          {/if}
        </div>

        <div class="form-group">
          <label for="publishedYear">Tahun Terbit</label>
          <input
            id="publishedYear"
            type="number"
            class:invalid={Boolean(fieldErrors.publishedYear)}
            bind:value={publishedYear}
          />
          {#if fieldErrors.publishedYear}
            <small class="err">{fieldErrors.publishedYear}</small>
          {/if}
        </div>

        <div class="form-group">
          <label for="stock">Stok</label>
          <input
            id="stock"
            type="number"
            class:invalid={Boolean(fieldErrors.stock)}
            bind:value={stock}
          />
          {#if fieldErrors.stock}
            <small class="err">{fieldErrors.stock}</small>
          {/if}
        </div>
      </div>

      <div class="form-group">
        <label for="description">Deskripsi (Opsional)</label>
        <textarea
          id="description"
          rows="3"
          bind:value={description}
          placeholder="Ringkasan singkat isi buku..."
        ></textarea>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-cancel" onclick={onCancel} disabled={isSubmitting}>
          Batal
        </button>
        <button type="submit" class="btn-save" disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : 'Simpan Data'}
        </button>
      </div>
    </form>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(79, 24, 24, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    z-index: 50;
  }
  .modal-box {
    box-sizing: border-box;
    background: #FFFFFF;
    border-top: 5px solid #FF5244;
    width: 100%;
    max-width: 530px;
    border-radius: 10px;
    padding: 1.5rem;
    box-shadow: 0 10px 25px rgba(79, 24, 24, 0.25);
  }
  h2 {
    margin: 0 0 1rem;
    font-size: 1.25rem;
    color: #4F1818;
  }
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-bottom: 0.85rem;
    min-width: 0;
  }
  .form-row {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 0.8fr);
    gap: 0.65rem;
  }
  label {
    font-size: 0.88rem;
    font-weight: 600;
    color: #4F1818;
  }
  input,
  textarea {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    padding: 0.55rem 0.75rem;
    border: 1px solid rgba(79, 24, 24, 0.25);
    border-radius: 6px;
    font-size: 0.92rem;
    color: #4F1818;
    background: #FFFFFF;
  }
  input:focus,
  textarea:focus {
    outline: 2px solid #FF5244;
    border-color: #FF5244;
  }
  input.invalid {
    border-color: #FF5244;
    background: #FFF6F5;
  }
  .err {
    color: #FF5244;
    font-size: 0.8rem;
    font-weight: 600;
  }
  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.65rem;
    margin-top: 1.1rem;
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
  .btn-save {
    background: #FF5244;
    color: #FFFFFF;
    border: none;
    padding: 0.55rem 1.15rem;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-save:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
</style>