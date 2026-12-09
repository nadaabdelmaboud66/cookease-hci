import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth';
import { RecipeService } from '../../core/services/recipe';
import { Recipe } from '../../core/models';
import { RecipeCardComponent } from '../recipe-card/recipe-card';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="min-height: calc(100vh - 65px); display: flex; align-items: center; justify-content: center; padding: 24px; text-align: center;">
      @if (authService.currentUser$ | async; as user) {
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; padding: 40px; max-width: 500px; width: 100%;">
          <h1 style="font-size: 2rem; margin-bottom: 10px;">
            Hello, <span style="color: var(--accent-green);">{{ user.username }}</span>!
          </h1>
          <p style="color: var(--text-muted);">
            Welcome to CookEase. You are logged in successfully!
          </p>
        </div>
      }
    </div>
  `
})
export class FeedComponent {
  authService = inject(AuthService);
}
