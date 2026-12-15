import type { User } from '../types';

const TOKEN_KEY = 'buku_app_token';
const USER_KEY = 'buku_app_user';

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));

    if (typeof payload.exp === 'number') {
      return Date.now() >= payload.exp * 1000;
    }
    return false;
  } catch {
    return false;
  }
}

class AuthStore {
  token = $state<string | null>(null);
  user = $state<User | null>(null);

  constructor() {
    if (typeof window !== 'undefined') {
      this.syncFromStorage();

      // Sinkronisasi otomatis jika user login/logout di tab lain
      window.addEventListener('storage', (event) => {
        if (event.key === TOKEN_KEY || event.key === USER_KEY) {
          this.syncFromStorage();
        }
      });
    }
  }

  syncFromStorage() {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken || isTokenExpired(savedToken)) {
      this.logout();
      return;
    }

    this.token = savedToken;
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) {
      try {
        this.user = JSON.parse(savedUser);
      } catch {
        this.user = null;
      }
    }
  }

  get isAuthenticated(): boolean {
    return Boolean(this.token) && !isTokenExpired(this.token!);
  }

  checkSession(): boolean {
    if (!this.token) return false;
    if (isTokenExpired(this.token)) {
      this.logout();
      return false;
    }
    return true;
  }

  login(token: string, user: User) {
    this.token = token;
    this.user = user;
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }

  logout() {
    this.token = null;
    this.user = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }
}

export const authStore = new AuthStore();