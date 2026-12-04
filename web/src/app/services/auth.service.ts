import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Rol, Usuario } from '../models/foto';

interface LoginResponse { access_token: string; }
interface TokenPayload { sub: number; email: string; rol: Rol; exp: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly token = signal<string | null>(localStorage.getItem('folio-token'));
  readonly usuario = computed<Usuario | null>(() => this.decode(this.token()));
  readonly authenticated = computed(() => !!this.usuario());
  readonly isAdmin = computed(() => this.usuario()?.rol === 'admin');

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, { email, password }).pipe(
      tap(({ access_token }) => {
        localStorage.setItem('folio-token', access_token);
        this.token.set(access_token);
      }),
    );
  }

  register(nombre: string, email: string, password: string) {
    return this.http.post<Usuario>(`${API_URL}/auth/registro`, { nombre, email, password });
  }

  logout() {
    localStorage.removeItem('folio-token');
    this.token.set(null);
    void this.router.navigate(['/']);
  }

  private decode(token: string | null): Usuario | null {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as TokenPayload;
      if (payload.exp * 1000 <= Date.now()) return null;
      return { id: payload.sub, nombre: payload.email.split('@')[0], email: payload.email, rol: payload.rol };
    } catch {
      return null;
    }
  }
}
