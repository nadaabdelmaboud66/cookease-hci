import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth';
import { RecipeService } from '../../core/services/recipe';
import { Ingredient, Recipe } from '../../core/models';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-recipe-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './recipe-form.html',
  styleUrl: './recipe-form.css'
})
export class RecipeFormComponent implements OnInit, OnDestroy {
  recipeForm: FormGroup;
  recipeCategories = [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Appetizer',
    'Side Dish',
    'Soup',
    'Salad',
    'Snack',
    'Dessert',
    'Drinks',
    'Vegan',
    'Vegetarian',
    'Healthy',
    'Quick & Easy'
  ];
  ingredientCategories = [
    'Produce',
    'Meat',
    'Seafood',
    'Dairy',
    'Pantry',
    'Spices',
    'Frozen',
    'Beverages'
  ];
  isEditMode = false;
  isSaving: boolean = false;
  isLoading: boolean = false;
  serverError: string = '';
  imageError: string = '';
  imagePreview: string = '';
  private recipeId: string | null = null;
  private existingRecipe: Recipe | null = null;
  private routeSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService,
    private authService: AuthService
  ) {
    this.recipeForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      image: [''],
      cuisine: ['', Validators.required],
      cookTime: [null, [Validators.required, Validators.min(1)]],
      servings: [null, [Validators.required, Validators.min(1)]],
      category: ['', Validators.required],
      ingredients: this.fb.array([this.createIngredientGroup()]),
      steps: this.fb.array([this.createStepControl()]),
      nutrition: this.fb.group({
        calories: [0, [Validators.required, Validators.min(0)]],
        protein: [0, [Validators.required, Validators.min(0)]],
        carbs: [0, [Validators.required, Validators.min(0)]],
        fat: [0, [Validators.required, Validators.min(0)]]
      })
    });
  }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.recipeId = id;
        this.loadRecipe(id);
      } else {
        this.isEditMode = false;
        this.recipeId = null;
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  get steps(): FormArray {
    return this.recipeForm.get('steps') as FormArray;
  }

  createIngredientGroup(ingredient?: Ingredient): FormGroup {
    return this.fb.group({
      name: [ingredient?.name ?? '', Validators.required],
      quantity: [ingredient?.quantity ?? null, [Validators.required, Validators.min(0)]],
      unit: [ingredient?.unit ?? '', Validators.required],
      category: [ingredient?.category ?? '', Validators.required]
    });
  }

  createStepControl(step = ''): FormControl<string | null> {
    return this.fb.control(step, Validators.required);
  }

  addIngredient(): void {
    this.ingredients.push(this.createIngredientGroup());
  }

  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) {
      this.ingredients.removeAt(index);
    }
  }

  addStep(): void {
    this.steps.push(this.createStepControl());
  }

  removeStep(index: number): void {
    if (this.steps.length > 1) {
      this.steps.removeAt(index);
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.imageError = '';

    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.imageError = 'Please select a valid image file.';
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.imageError = 'Image size must be less than 2 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.imagePreview = result;
      this.recipeForm.patchValue({ image: result });
    };
    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.imagePreview = '';
    this.recipeForm.patchValue({ image: '' });
  }

  onSubmit(): void {
    this.serverError = '';
    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formValue = this.recipeForm.value;

    if (this.isEditMode && this.recipeId) {
      if (!this.existingRecipe) {
        this.isSaving = false;
        this.serverError = 'Recipe could not be loaded.';
        return;
      }

      const updatedRecipe: Recipe = {
        ...this.existingRecipe,
        ...formValue,
        ingredients: formValue.ingredients as Ingredient[],
        steps: formValue.steps as string[]
      };

      this.recipeService.updateRecipe(this.recipeId, updatedRecipe).subscribe({
        next: () => this.router.navigate(['/recipes', this.recipeId]),
        error: () => this.saveError('Could not update the recipe.')
      });
      return;
    }

    const currentUserId = this.authService.currentUserValue?.id;
    if (!currentUserId) {
      this.isSaving = false;
      this.serverError = 'You must be logged in to create a recipe.';
      return;
    }

    const newRecipe: Omit<Recipe, 'id'> = {
      ...formValue,
      authorId: currentUserId,
      ingredients: formValue.ingredients as Ingredient[],
      steps: formValue.steps as string[],
      createdAt: new Date().toISOString()
    };

    this.recipeService.createRecipe(newRecipe).subscribe({
      next: (created) => this.router.navigate(['/recipes', created.id]),
      error: () => this.saveError('Could not create the recipe.')
    });
  }

  cancel(): void {
    if (this.isEditMode && this.recipeId) {
      this.router.navigate(['/recipes', this.recipeId]);
    } else {
      this.router.navigate(['/feed']);
    }
  }

  private loadRecipe(id: string): void {
    this.isLoading = true;
    this.serverError = '';
    this.recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        if (recipe.authorId !== this.authService.currentUserValue?.id) {
          this.isLoading = false;
          this.serverError = 'You can only edit your own recipes.';
          return;
        }
        this.existingRecipe = recipe;
        this.recipeForm.patchValue({
          title: recipe.title,
          description: recipe.description,
          image: recipe.image,
          cuisine: recipe.cuisine,
          cookTime: recipe.cookTime,
          servings: recipe.servings,
          category: recipe.category,
          nutrition: recipe.nutrition
        });
        this.imagePreview = recipe.image || '';

        this.ingredients.clear();
        recipe.ingredients.forEach((ingredient) =>
          this.ingredients.push(this.createIngredientGroup(ingredient))
        );
        if (this.ingredients.length === 0) {
          this.ingredients.push(this.createIngredientGroup());
        }

        this.steps.clear();
        recipe.steps.forEach((step) => this.steps.push(this.createStepControl(step)));
        if (this.steps.length === 0) {
          this.steps.push(this.createStepControl());
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.serverError = 'Recipe not found or the server is not running.';
      }
    });
  }

  private saveError(message: string): void {
    this.isSaving = false;
    this.serverError = message;
  }
}