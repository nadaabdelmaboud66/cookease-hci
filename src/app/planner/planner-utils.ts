import { DayMeals, Ingredient, Recipe } from '../core/models';
export interface ShoppingListItem {
  key: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getWeekStart(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return formatLocalDate(monday);
}

export function getWeekDates(weekStart: string): string[] {
  const monday = parseLocalDate(weekStart);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return formatLocalDate(date);
  });
}

export function collectIngredients(
  recipes: Recipe[],
  plannedRecipeIds: unknown[]
): Ingredient[] {
  const byId = new Map(
    recipes
      .filter(recipe => recipe.id != null)
      .map(recipe => [String(recipe.id), recipe])
  );

  return plannedRecipeIds.flatMap(
    id => byId.get(String(id))?.ingredients ?? []
  );
}

export function createEmptyMealPlanDays(weekStart: string): Record<string, DayMeals> {
  return Object.fromEntries(getWeekDates(weekStart).map(date => [
    date,
    { breakfast: [], lunch: [], dinner: [], snacks: [] }
  ]));
}

export function aggregateShoppingItems(ingredients: Ingredient[]): ShoppingListItem[] {
  const items = new Map<string, ShoppingListItem>();

  for (const ingredient of ingredients) {
    const name = ingredient.name.trim();
    const unit = ingredient.unit.trim();
    const category = ingredient.category.trim() || 'Other';
    const key = JSON.stringify([
      name.toLowerCase(),
      unit.toLowerCase(),
      category.toLowerCase()
    ]);
    const existing = items.get(key);

    if (existing) {
      existing.quantity += ingredient.quantity;
    } else {
      items.set(key, { key, name, quantity: ingredient.quantity, unit, category });
    }
  }

  return Array.from(items.values()).sort((a, b) =>
    a.category.localeCompare(b.category) ||
    a.name.localeCompare(b.name) ||
    a.unit.localeCompare(b.unit)
  );
}
