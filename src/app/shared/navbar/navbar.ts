import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a routerLink="/feed" class="logo">Cook<span>Ease</span></a>

      @if (authService.currentUser$ | async; as user) {
        <div class="links">
          <a routerLink="/feed" routerLinkActive="active">Home</a>
          <a routerLink="/recipes/new" routerLinkActive="active">Add Recipe</a>
          <a routerLink="/saved" routerLinkActive="active">Saved</a>
          <a routerLink="/planner" routerLinkActive="active">Planner</a>
          <a routerLink="/shopping-list" routerLinkActive="active">Shopping List</a>
          <a routerLink="/profile" routerLinkActive="active">{{ user.username }}</a>
        </div>
        <button (click)="authService.logout()" class="logout-btn">Logout</button>
      } @else {
        <div class="auth-actions">
          <a routerLink="/login" routerLinkActive="active" class="nav-link">Sign In</a>
          <a routerLink="/register" routerLinkActive="active" class="register-btn">Create Account</a>
        </div>
      }
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky; top: 0; z-index: 100;
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 24px; background: var(--bg-card); border-bottom: 1px solid var(--border-color);
    }
    .logo { font-size: 1.4rem; font-weight: 700; color: #fff; text-decoration: none; }
    .logo span { color: var(--accent-green); }
    .links, .auth-actions { display: flex; align-items: center; gap: 18px; }
    .links a, .nav-link { color: var(--text-muted); text-decoration: none; font-weight: 500; }
    .links a.active, .links a:hover, .nav-link.active, .nav-link:hover { color: var(--accent-green); }
    .logout-btn {
      background: transparent; border: 1px solid var(--accent-green); color: var(--accent-green);
      padding: 6px 14px; border-radius: 999px; cursor: pointer; font-weight: 600;
    }
    .register-btn {
      background: var(--accent-green); color: #111211; text-decoration: none;
      padding: 7px 16px; border-radius: 999px; font-weight: 700; font-size: 0.9rem;
    }
  `]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}
}
