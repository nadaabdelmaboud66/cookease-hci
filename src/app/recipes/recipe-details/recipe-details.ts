import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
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
import { SaveButtonComponent } from '../../saved/save-button/save-button';
import { ReviewsComponent } from '../../social/reviews/reviews';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog';
import { CookTimePipe } from '../../shared/pipes/cook-time.pipe';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { CookTimeBadgeDirective } from '../../shared/directives/cook-time-badge.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-recipe-details',
  standalone: true,
  imports: [CommonModule, RouterLink, NutritionDisplayComponent , LikeButtonComponent ,CommentsComponent, FollowButtonComponent,
     SaveButtonComponent, ReviewsComponent, MatProgressSpinnerModule,CookTimePipe,ImgFallbackDirective,CookTimeBadgeDirective],
  templateUrl: './recipe-details.html',
  styleUrl: './recipe-details.css'
})
export class RecipeDetailsComponent implements OnInit, OnDestroy {
  recipe: Recipe | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  isDeleting: boolean = false;
  paramsSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.paramsSub = this.route.params.subscribe((params) => {
      this.loadRecipe(params['id']);
    });
  }

  loadRecipe(id: string) {
    this.isLoading = true;
    this.errorMessage = '';
    this.recipeService.getRecipeById(id).subscribe({
      next: (data) => {
        this.recipe = data;
        this.isLoading = false;
      },
      error: () => {
        this.recipe = null;
        this.errorMessage = 'Recipe not found, or the server is not running.';
        this.isLoading = false;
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

  this.dialog
    .open(ConfirmDialogComponent, {
      data: {
        title: 'Delete recipe?',
        message: `"${recipe.title}" will be permanently deleted. This cannot be undone.`,
        confirmText: 'Delete'
      }
    })
    .afterClosed()
    .subscribe((confirmed) => {
      if (!confirmed) return;

      this.isDeleting = true;

      this.recipeService.deleteRecipe(recipe.id!).subscribe({
        next: () => {
          this.snackBar.open('Recipe deleted', 'OK', {
            duration: 3000
          });
          this.router.navigate(['/feed']);
        },
        error: () => {
          this.isDeleting = false;
          this.errorMessage = 'Could not delete the recipe.';
        }
      });
    });
}}
