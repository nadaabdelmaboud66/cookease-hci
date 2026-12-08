import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, switchMap, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:3000/users';
  private storageKey = 'cookease_user';

  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(this.storageKey);
    return raw ? JSON.parse(raw) : null;
  }

  private setSession(user: User): void {
    const { password, ...safeUser } = user;
    localStorage.setItem(this.storageKey, JSON.stringify(safeUser));
    this.currentUserSubject.next(safeUser);
  }

 register(userData: User): Observable<User> {
    return this.http.get<User[]>(this.apiUrl).pipe(
      switchMap((users) => {
        const exists = users.some(
          (u) => u.email.toLowerCase() === userData.email.toLowerCase()
        );
        if (exists) {
          return throwError(() => new Error('Email is already registered'));
        }
        return this.http.post<User>(this.apiUrl, userData);
      }),
      tap((createdUser) => this.setSession(createdUser))
    );
  }

  login(email: string, password: string): Observable<User> {
    return this.http.get<User[]>(this.apiUrl).pipe(
      map((users) => {
        const found = users.find(
          (u) =>
            u.email.toLowerCase() === email.trim().toLowerCase() &&
            u.password === password
        );
        if (!found) {
          throw new Error('Incorrect email or password');
        }
        return found;
      }),
      tap((user) => this.setSession(user))
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }
}
