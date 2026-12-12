import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { RecipeService } from '../../core/services/recipe';
import { Recipe } from '../../core/models';
import { NutritionDisplayComponent } from '../nutrition-display/nutrition-display';
import { AuthService } from '../../core/services/auth';
import { LikeButtonComponent } from '../../social/like-button/like-button';
import { CommentsComponent } from '../../social/comments/comments';
import { FollowButtonComponent } from '../../social/follow-button/follow-button';

@Component({
  selector: 'app-recipe-details',
  standalone: true,
  imports: [CommonModule, RouterLink, NutritionDisplayComponent , LikeButtonComponent ,CommentsComponent, FollowButtonComponent],
  templateUrl: './recipe-details.html',
  styleUrl: './recipe-details.css'
})
export class RecipeDetailsComponent implements OnInit, OnDestroy {
  recipe = signal<Recipe | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');
  isDeleting = signal(false);
  paramsSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService
  ) {}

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

  canManageRecipe(recipe: Recipe): boolean {
    return recipe.authorId === this.authService.currentUserValue?.id;
  }

  deleteRecipe(recipe: Recipe): void {
    if (!recipe.id || !this.canManageRecipe(recipe)) {
      return;
    }
    if (!confirm('Are you sure you want to delete this recipe?')) {
      return;
    }

    this.isDeleting.set(true);
    this.recipeService.deleteRecipe(recipe.id).subscribe({
      next: () => this.router.navigate(['/feed']),
      error: () => {
        this.isDeleting.set(false);
        this.errorMessage.set('Could not delete the recipe.');
      }
    });
  }
}
