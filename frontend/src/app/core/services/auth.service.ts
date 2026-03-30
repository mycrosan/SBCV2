import { Injectable, signal, inject, PLATFORM_ID, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, tap, catchError, throwError } from 'rxjs';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  cpf?: string;
  phone?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private platformId = inject(PLATFORM_ID);
  private injector = inject(Injector);
  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/users';

  isAuthenticated = signal<boolean>(this.hasToken());
  currentUser = signal<User | null>(this.getStoredUser());

  login(email: string, password: string): Observable<boolean> {
    // Busca usuário pelo email no json-server
    return this.http.get<User[]>(`${this.apiUrl}?email=${email}`).pipe(
      map(users => {
        const user = users[0];
        if (user && user.password === password) {
          // Simula a geração de um token JWT
          const fakeJwt = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify(user))}.falsa-assinatura`;
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('token', fakeJwt);
            // Salva o objeto completo sem o campo password por segurança
            const { password: _, ...safeUser } = user;
            localStorage.setItem('user', JSON.stringify(safeUser));
            this.currentUser.set(safeUser);
          }
          this.isAuthenticated.set(true);
          return true;
        }
        return false;
      }),
      tap(success => {
        if (success) {
          this.injector.get(Router).navigate(['/dashboard']);
        }
      }),
      catchError(() => of(false))
    );
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.injector.get(Router).navigate(['/login']);
  }

  refreshUser(): Observable<User | null> {
    const user = this.currentUser();
    if (!user || !user.id) return of(null);

    return this.http.get<User>(`${this.apiUrl}/${user.id}`).pipe(
      tap(updatedUser => {
        if (updatedUser) {
          const { password: _, ...safeUser } = updatedUser;
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('user', JSON.stringify(safeUser));
          }
          this.currentUser.set(safeUser);
        }
      }),
      catchError(() => of(null))
    );
  }

  updateUser(userId: string, data: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/${userId}`, data).pipe(
      tap(updatedUser => {
        if (updatedUser) {
          const { password: _, ...safeUser } = updatedUser;
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem('user', JSON.stringify(safeUser));
          }
          this.currentUser.set(safeUser);
        }
      }),
      catchError(err => throwError(() => err))
    );
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  private hasToken(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem('token');
    }
    return false;
  }

  private getStoredUser(): User | null {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  }
}
