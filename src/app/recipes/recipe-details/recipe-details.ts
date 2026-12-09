import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { RecipeService } from '../../core/services/recipe';
import { Recipe } from '../../core/models';
import { NutritionDisplayComponent } from '../nutrition-display/nutrition-display';

@Component({
  selector: 'app-recipe-details',
  standalone: true,
  imports: [CommonModule, RouterLink, NutritionDisplayComponent],
  templateUrl: './recipe-details.html',
  styleUrl: './recipe-details.css'
})
export class RecipeDetailsComponent implements OnInit, OnDestroy {
  recipe = signal<Recipe | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');
  paramsSub!: Subscription;

  constructor(private route: ActivatedRoute, private recipeService: RecipeService) {}

  ngOnInit() {
    this.paramsSub = this.route.params.subscribe((params) => {
      this.loadRecipe(params['id']);
    });
  }

  loadRecipe(id: string) {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.recipeService.getRecipeById(id).subscribe({
      next: (data) => {
        this.recipe.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.recipe.set(null);
        this.errorMessage.set('Recipe not found, or the server is not running.');
        this.isLoading.set(false);
      }
    });
  }

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
  }
}