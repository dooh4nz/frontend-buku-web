export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  publishedYear: number;
  stock: number;
  description?: string;
}

export interface BookPayload {
  title: string;
  author: string;
  category: string;
  publishedYear: number;
  stock: number;
  description?: string;
}

export interface User {
  id?: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}