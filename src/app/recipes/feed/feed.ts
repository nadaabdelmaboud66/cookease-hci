import { Component, OnInit, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { RecipeService } from '../../core/services/recipe';
import { Recipe } from '../../core/models';
import { RecipeCardComponent } from '../recipe-card/recipe-card';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [RecipeCardComponent],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class FeedComponent implements OnInit {
  recipes = signal<Recipe[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');
  userName = '';

  constructor(private recipeService: RecipeService, private authService: AuthService) {}

  ngOnInit() {
    this.userName = this.authService.currentUserValue?.username || '';

    this.recipeService.getRecipes().subscribe({
      next: (data) => {
        this.recipes.set(data.reverse());
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load recipes. Make sure the server is running (npm run server).');
        this.isLoading.set(false);
      }
    });
  }
}
