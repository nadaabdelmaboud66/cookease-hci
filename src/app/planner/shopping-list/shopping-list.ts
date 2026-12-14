import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { MealPlan } from '../../core/models';
import { AuthService } from '../../core/services/auth';
import { MealPlanService } from '../../core/services/meal-plan';
import { RecipeService } from '../../core/services/recipe';
import {
  aggregateShoppingItems,
  formatLocalDate,
  getWeekStart,
  parseLocalDate,
  ShoppingListItem
} from '../planner-utils';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-shopping-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './shopping-list.html',
  styleUrl: './shopping-list.css'
})
export class ShoppingListComponent implements OnInit {
  weekStart = getWeekStart(new Date());
  plan: MealPlan | null = null;
  items: ShoppingListItem[] = [];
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

  get weekLabel(): string {
    const start = parseLocalDate(this.weekStart);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} – ${end.toLocaleDateString('en-US', {
      ...options,
      year: 'numeric'
    })}`;
  }

  get categories(): string[] {
    return Array.from(new Set(this.items.map(item => item.category)))
      .sort((a, b) => a.localeCompare(b));
  }

  get uncheckedCount(): number {
    return this.items.filter(item => !this.isChecked(item)).length;
  }

  get checkedCount(): number {
    return this.items.length - this.uncheckedCount;
  }

  getItemsForCategory(category: string): ShoppingListItem[] {
    return this.items.filter(item => item.category === category);
  }

  isChecked(item: ShoppingListItem): boolean {
    return !!this.plan?.checkedItems.includes(item.key);
  }

  toggleItem(item: ShoppingListItem): void {
    if (!this.plan || this.isSaving) return;
    const checkedItems = this.plan.checkedItems || [];
    const nextCheckedItems = this.isChecked(item)
      ? checkedItems.filter(key => key !== item.key)
      : [...checkedItems, item.key];
    this.savePlan({ ...this.plan, checkedItems: nextCheckedItems });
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

    if (!userId) {
      this.plan = null;
      this.items = [];
      this.isLoading = false;
      this.errorMessage = 'Please sign in again to view your shopping list.';
      return;
    }

    this.isLoading = true;
    this.plan = null;
    this.items = [];

    this.mealPlans.getMealPlan(userId, this.weekStart).pipe(
      switchMap(plan => {
        if (!plan) return of({ plan: null, items: [] as ShoppingListItem[] });
        return this.recipeService.getRecipes().pipe(
          map(recipes => {
            const recipeIds = Object.values(plan.days || {})
              .flatMap(day => Object.values(day).flat());
            const ingredients = recipes
              .filter(recipe => recipe.id && recipeIds.includes(String(recipe.id)))
              .flatMap(recipe => recipe.ingredients || []);
            return { plan, items: aggregateShoppingItems(ingredients) };
          })
        );
      })
    ).subscribe({
      next: ({ plan, items }) => {
        if (requestId !== this.requestId) return;
        this.plan = plan
          ? { ...plan, checkedItems: plan.checkedItems || [] }
          : null;
        this.items = items;
        this.isLoading = false;
      },
      error: () => {
        if (requestId !== this.requestId) return;
        this.errorMessage = 'Could not load your shopping list. Make sure the API server is running.';
        this.isLoading = false;
      }
    });
  }

  private savePlan(updated: MealPlan): void {
    if (!updated.id) {
      this.errorMessage = 'This meal plan cannot be saved because it has no ID.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.statusMessage = '';
    this.mealPlans.updateMealPlan(updated.id, updated).subscribe({
      next: savedPlan => {
        this.plan = { ...savedPlan, checkedItems: savedPlan.checkedItems || [] };
        this.statusMessage = 'Shopping list updated.';
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Could not update your shopping list. Please try again.';
        this.isSaving = false;
      }
    });
  }
}
