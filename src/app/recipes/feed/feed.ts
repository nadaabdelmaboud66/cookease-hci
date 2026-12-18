import { Component, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { RecipeService } from '../../core/services/recipe';
import { Recipe, RecipeFilters } from '../../core/models';
import { SearchBarComponent } from '../../shared/search-bar/search-bar';
import { RecipeCardComponent } from '../recipe-card/recipe-card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-feed',
  standalone: true,
  imports: [RecipeCardComponent, SearchBarComponent, MatProgressSpinnerModule],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class FeedComponent implements OnInit {
  recipes: Recipe[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';
  userName = '';
  filters: RecipeFilters = { query: '', cuisine: '', ingredient: '', maxTime: null };

  get cuisines(): string[] {
    const cuisines: string[] = [];
    for (const recipe of this.recipes) {
      if (!cuisines.includes(recipe.cuisine)) cuisines.push(recipe.cuisine);
    }
    return cuisines.sort();
  }
  get filteredRecipes(): Recipe[] {
    return this.recipeService.filterRecipes(this.recipes, this.filters);
  }
  onFiltersChange(filters: RecipeFilters): void {
    this.filters = filters;
  }

  constructor(private recipeService: RecipeService, private authService: AuthService) {}

  ngOnInit() {
    this.userName = this.authService.currentUserValue?.username || '';

    this.recipeService.getRecipes().subscribe({
      next: (data) => {
        this.recipes = data.reverse();
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load recipes. Make sure the server is running (npm run server).';
        this.isLoading = false;
      }
    });
  }
}
