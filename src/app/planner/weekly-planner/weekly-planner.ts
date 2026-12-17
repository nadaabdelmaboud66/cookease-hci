import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/services/auth';
import { MealPlanService } from '../../core/services/meal-plan';
import { RecipeService } from '../../core/services/recipe';
import { DayMeals, MealPlan, Recipe } from '../../core/models';
import {
  createEmptyMealPlanDays,
  formatLocalDate,
  getWeekDates,
  getWeekStart,
  parseLocalDate
} from '../planner-utils';

type MealType = keyof DayMeals;

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-weekly-planner',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './weekly-planner.html',
  styleUrl: './weekly-planner.css'
})
export class WeeklyPlannerComponent implements OnInit {
  readonly mealTypes: { key: MealType; label: string }[] = [
    { key: 'breakfast', label: 'Breakfast' },
    { key: 'lunch', label: 'Lunch' },
    { key: 'dinner', label: 'Dinner' },
    { key: 'snacks', label: 'Snacks' }
  ];

  weekStart = getWeekStart(new Date());
  recipes: Recipe[] = [];
  plan: MealPlan | null = null;
  selectedRecipeIds: Record<string, string> = {};
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  statusMessage = '';
  private requestId = 0;

  constructor(
    private auth: AuthService,
    private mealPlans: MealPlanService,
    private recipeService: RecipeService
  ) {}

  ngOnInit(): void {
    this.loadWeek();
  }

  get days(): string[] {
    return getWeekDates(this.weekStart);
  }

  get weekLabel(): string {
    const dates = this.days;
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const start = parseLocalDate(dates[0]).toLocaleDateString('en-US', options);
    const end = parseLocalDate(dates[6]).toLocaleDateString('en-US', {
      ...options,
      year: 'numeric'
    });
    return `${start} – ${end}`;
  }

  get today(): string {
    return formatLocalDate(new Date());
  }

  formatDayName(date: string): string {
    return parseLocalDate(date).toLocaleDateString('en-US', { weekday: 'long' });
  }

  formatDayDate(date: string): string {
    return parseLocalDate(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  }

  getSlotKey(date: string, meal: MealType): string {
    return `${date}-${meal}`;
  }

  onRecipeSelected(key: string, event: Event): void {
    this.selectedRecipeIds[key] = (event.target as HTMLSelectElement).value;
  }

  canAddRecipe(date: string, meal: MealType): boolean {
    const recipeId = this.selectedRecipeIds[this.getSlotKey(date, meal)];
    return !!recipeId && !this.plan?.days[date]?.[meal].includes(recipeId);
  }

  findRecipe(recipeId: string): Recipe | undefined {
    return this.recipes.find(recipe => String(recipe.id) === String(recipeId));
  }

  addRecipe(date: string, meal: MealType): void {
    if (!this.plan || this.isSaving) return;

    const key = this.getSlotKey(date, meal);
    const recipeId = this.selectedRecipeIds[key];
    if (!recipeId || this.plan.days[date][meal].includes(recipeId)) return;

    const currentDay = this.plan.days[date];
    const updated: MealPlan = {
      ...this.plan,
      days: {
        ...this.plan.days,
        [date]: { ...currentDay, [meal]: [...currentDay[meal], recipeId] }
      }
    };

    this.savePlan(updated, 'Meal added to your week.');
    this.selectedRecipeIds[key] = '';
  }

  removeRecipe(date: string, meal: MealType, recipeId: string): void {
    if (!this.plan || this.isSaving) return;

    const currentDay = this.plan.days[date];
    const updated: MealPlan = {
      ...this.plan,
      days: {
        ...this.plan.days,
        [date]: {
          ...currentDay,
          [meal]: currentDay[meal].filter(id => id !== recipeId)
        }
      }
    };
    this.savePlan(updated, 'Meal removed from your week.');
  }

  changeWeek(offset: number): void {
    if (this.isLoading || this.isSaving) return;
    const nextWeek = parseLocalDate(this.weekStart);
    nextWeek.setDate(nextWeek.getDate() + offset);
    this.weekStart = formatLocalDate(nextWeek);
    this.loadWeek();
  }

  goToCurrentWeek(): void {
    if (this.isLoading || this.isSaving) return;
    this.weekStart = getWeekStart(new Date());
    this.loadWeek();
  }

  private loadWeek(): void {
    const userId = this.auth.currentUserValue?.id;
    const requestId = ++this.requestId;
    this.errorMessage = '';
    this.statusMessage = '';
    this.selectedRecipeIds = {};

    if (!userId) {
      this.plan = null;
      this.isLoading = false;
      this.errorMessage = 'Please sign in again to manage your meal plan.';
      return;
    }

    const weekStart = this.weekStart;
    this.isLoading = true;
    this.plan = null;

    const plan$ = this.mealPlans.getMealPlan(userId, weekStart).pipe(
      switchMap(plan => plan
        ? of(plan)
        : this.mealPlans.createMealPlan({
            userId,
            weekStart,
            days: createEmptyMealPlanDays(weekStart),
            checkedItems: []
          })
      )
    );

    forkJoin({
      recipes: this.recipeService.getRecipes(),
      plan: plan$
    }).subscribe({
      next: ({ recipes, plan }) => {
        if (requestId !== this.requestId) return;
        this.recipes = recipes;
        this.plan = {
          ...plan,
          days: { ...createEmptyMealPlanDays(weekStart), ...plan.days },
          checkedItems: plan.checkedItems || []
        };
        this.isLoading = false;
      },
      error: () => {
        if (requestId !== this.requestId) return;
        this.errorMessage = 'Could not load the meal plan. Make sure the API server is running.';
        this.isLoading = false;
      }
    });
  }

  private savePlan(updated: MealPlan, successMessage: string): void {
    if (!updated.id) {
      this.errorMessage = 'This meal plan cannot be saved because it has no ID.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.statusMessage = '';
    this.mealPlans.updateMealPlan(updated.id, updated).subscribe({
      next: savedPlan => {
        this.plan = {
          ...savedPlan,
          days: { ...createEmptyMealPlanDays(this.weekStart), ...savedPlan.days },
          checkedItems: savedPlan.checkedItems || []
        };
        this.statusMessage = successMessage;
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Could not save your meal plan. Please try again.';
        this.isSaving = false;
      }
    });
  }
}
