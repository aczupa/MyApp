
import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { tap, switchMap, catchError, of } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = '/api';

  private loginUrl = `${this.apiUrl}/auth/login`;
  private registerUrl = `${this.apiUrl}/auth/register`;
  private meUrl = `${this.apiUrl}/account/me`;

  private platformId = inject(PLATFORM_ID);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  token = signal<string | null>(
    this.isBrowser ? sessionStorage.getItem('accessToken') : null
  );

  isAdmin = signal(false);

  isLoggedIn = computed(() => this.token() !== null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  login(email: string, password: string) {
    return this.http
      .post<{ accessToken: string }>(
        this.loginUrl,
        { email, password }
      )
      .pipe(
        tap(response => {
          this.token.set(response.accessToken);

          if (this.isBrowser) {
            sessionStorage.setItem('accessToken', response.accessToken);
          }
        }),

        switchMap(() =>
          this.http.get<{ isAdmin: boolean }>(this.meUrl)
        ),

        tap(me => this.isAdmin.set(me.isAdmin))
      );
  }

 

  restoreSession() {
    if (!this.token()) {
      return of(null);
    }

    return this.http
      .get<{ isAdmin: boolean }>(this.meUrl)
      .pipe(
        tap(me => this.isAdmin.set(me.isAdmin)),
        catchError(() => {
          this.logout();
          return of(null);
        })
      );
  }


  register(email: string, password: string) {
    return this.http.post(
      this.registerUrl,
      { email, password }
    );
  }

  logout() {
    this.token.set(null);
    this.isAdmin.set(false);

    if (this.isBrowser) {
      sessionStorage.removeItem('accessToken');
    }

    this.router.navigate(['/']);
  }
}
