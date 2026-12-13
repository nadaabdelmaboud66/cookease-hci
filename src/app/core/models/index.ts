export interface User {
  id?: string;
  username: string;
  email: string;
  password?: string;
  avatar?: string;
  bio?: string;
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category: string;
}

export interface Recipe {
  id?: string;
  authorId: string;
  title: string;
  description: string;
  image: string;
  cuisine: string;
  cookTime: number;
  servings: number;
  category: string;
  ingredients: Ingredient[];
  steps: string[];
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  createdAt: string;
}

export interface Follow { id?: string; followerId: string; followingId: string; }
export interface Like { id?: string; recipeId: string; userId: string; }
export interface Comment { id?: string; recipeId: string; userId: string; text: string; createdAt: string; }
export interface Review { id?: string; recipeId: string; userId: string; rating: number; text: string; createdAt: string; }
export interface SavedRecipe { id?: string; userId: string; recipeId: string; }

export interface DayMeals {
  breakfast: string[];
  lunch: string[];
  dinner: string[];
  snacks: string[];
}

export interface MealPlan {
  id?: string;
  userId: string;
  weekStart: string;
  days: { [day: string]: DayMeals };
  checkedItems: string[];
}

export interface RecipeFilters {
  query: string;
  cuisine: string;
  ingredient: string;
  maxTime: number | null;
}
