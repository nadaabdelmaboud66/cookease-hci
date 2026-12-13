import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SavedRecipe } from '../models';

@Injectable({ providedIn: 'root' })
export class SavedRecipeService {
  private apiUrl = 'http://localhost:3000/savedRecipes';
  constructor(private http: HttpClient) {}

  getSavedRecipes(userId: string): Observable<SavedRecipe[]> {
    return this.http.get<SavedRecipe[]>(this.apiUrl).pipe(
      map(list => list.filter(item => String(item.userId) === String(userId)))
    );
  }
  save(userId: string, recipeId: string): Observable<SavedRecipe> {
    return this.http.post<SavedRecipe>(this.apiUrl, { userId, recipeId });
  }
  unsave(id: string): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }
}
