
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, switchMap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = '/api';

  private loginUrl = `${this.apiUrl}/auth/login`;
  private registerUrl = `${this.apiUrl}/auth/register`;
  private meUrl = `${this.apiUrl}/account/me`;

  token = signal<string | null>(null);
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
        tap(response => this.token.set(response.accessToken)),

        switchMap(() =>
          this.http.get<{ isAdmin: boolean }>(this.meUrl)
        ),

        tap(me => this.isAdmin.set(me.isAdmin))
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
    this.router.navigate(['/']);
  }
}
