import { goto } from '$app/navigation';
import { authStore } from './stores/auth.svelte';
import type { AuthResponse, Book, BookPayload } from './types';

const API_BASE_URL = 'http://localhost:5000/api';

function normalizeBook(raw: any): Book {
  return {
    id: Number(raw.id),
    title: raw.title ?? '',
    author: raw.author ?? '',
    category: raw.category ?? 'Umum',
    publishedYear: Number(raw.publishedYear ?? raw.published_year ?? new Date().getFullYear()),
    stock: Number(raw.stock ?? 0),
    description: raw.description ?? ''
  };
}

async function parseResponse(response: Response) {
  const json = await response.json().catch(() => ({}));

  if (response.status === 401) {
    authStore.logout();
    if (typeof window !== 'undefined') {
      goto('/login?guard=1');
    }
    throw new Error('Sesi login tidak valid atau telah berakhir. Silakan login ulang.');
  }

  if (!response.ok) {
    throw new Error(json.message || json.error || `Request gagal (HTTP ${response.status})`);
  }
  return json;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const result = await parseResponse(response);
  const payload = result.data ?? result;

  return {
    token: payload.token,
    user: payload.user ?? { name: email.split('@')[0], email }
  };
}

export async function registerUser(name: string, email: string, password: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  await parseResponse(response);
}

export async function getBooks(): Promise<Book[]> {
  const response = await fetch(`${API_BASE_URL}/books`);
  const result = await parseResponse(response);
  const list = Array.isArray(result) ? result : (result.data ?? result.books ?? []);
  return list.map(normalizeBook);
}

export async function getBookById(id: number): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/books/${id}`);
  const result = await parseResponse(response);
  const item = result.data ?? result;
  return normalizeBook(item);
}

export async function createBook(payload: BookPayload, token: string): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const result = await parseResponse(response);
  return normalizeBook(result.data ?? result);
}

export async function updateBook(id: number, payload: BookPayload, token: string): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const result = await parseResponse(response);
  return normalizeBook(result.data ?? result);
}

export async function deleteBook(id: number, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  await parseResponse(response);
}