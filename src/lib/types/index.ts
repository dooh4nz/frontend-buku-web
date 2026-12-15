export interface User {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  publishedYear: number;
  stock: number;
  description?: string;
  createdBy?: {
    id: number;
    name: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookPayload {
  title: string;
  author: string;
  category: string;
  publishedYear: number;
  stock: number;
  description?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<{ field: string; message: string }>;
}