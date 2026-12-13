import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe, RecipeFilters } from '../models';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private apiUrl = 'http://localhost:3000/recipes';

  constructor(private http: HttpClient) {}

  getRecipes(): Observable<Recipe[]> {
    return this.http.get<Recipe[]>(this.apiUrl);
  }

  getByAuthor(userId: string): Observable<Recipe[]> {
    return this.getRecipes().pipe(
      map(list => list.filter(recipe => String(recipe.authorId) === String(userId)))
    );
  }

  filterRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
    const query = filters.query.trim().toLowerCase();
    const ingredient = filters.ingredient.trim().toLowerCase();
    return recipes.filter(recipe => {
      const matchesQuery = recipe.title.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query);
      const matchesCuisine = !filters.cuisine || recipe.cuisine === filters.cuisine;
      const matchesIngredient = !ingredient || recipe.ingredients.some(item =>
        item.name.toLowerCase().includes(ingredient));
      const matchesTime = filters.maxTime === null || recipe.cookTime <= filters.maxTime;
      return matchesQuery && matchesCuisine && matchesIngredient && matchesTime;
    });
  }

  getRecipeById(id: string): Observable<Recipe> {
    return this.http.get<Recipe>(this.apiUrl + '/' + id);
  }

  createRecipe(recipe: Omit<Recipe, 'id'>): Observable<Recipe> {
    return this.http.post<Recipe>(this.apiUrl, recipe);
  }

  updateRecipe(id: string, recipe: Recipe): Observable<Recipe> {
    return this.http.patch<Recipe>(this.apiUrl + '/' + id, recipe);
  }

  deleteRecipe(id: string): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }
}