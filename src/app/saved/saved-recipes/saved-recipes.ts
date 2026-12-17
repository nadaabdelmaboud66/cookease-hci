import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Recipe, SavedRecipe } from '../../core/models';
import { RecipeService } from '../../core/services/recipe';
import { SavedRecipeService } from '../../core/services/saved-recipe';
import { AuthService } from '../../core/services/auth';
import { RecipeCardComponent } from '../../recipes/recipe-card/recipe-card';

interface SavedEntry { record: SavedRecipe; recipe?: Recipe; }
@Component({ selector:'app-saved-recipes', standalone:true,
  imports:[CommonModule, RouterLink, RecipeCardComponent],
  templateUrl:'./saved-recipes.html', styleUrl:'./saved-recipes.css' })
export class SavedRecipesComponent implements OnInit {
  entries$ = new BehaviorSubject<SavedEntry[]>([]);
  loading$ = new BehaviorSubject<boolean>(true);
  error$ = new BehaviorSubject<string>('');
  removing$ = new BehaviorSubject<boolean>(false);
  constructor(private saved: SavedRecipeService, private recipes: RecipeService, private auth: AuthService) {}
  ngOnInit(): void { this.load(); }
  load(): void {
    const id = this.auth.currentUserValue?.id;
    this.loading$.next(true); this.error$.next('');
    if (!id) { this.fail(); return; }
    this.saved.getSavedRecipes(id).subscribe({
      next: records => this.recipes.getRecipes().subscribe({
        next: recipes => {
          const entries: SavedEntry[] = [];
          for (const record of records) {
            entries.push({ record, recipe: recipes.find(r => String(r.id) === String(record.recipeId)) });
          }
          this.entries$.next(entries); this.loading$.next(false);
        }, error: () => this.fail()
      }), error: () => this.fail()
    });
  }
  remove(record: SavedRecipe): void {
    if (!record.id || this.removing$.value) return;
    this.removing$.next(true); this.error$.next('');
    this.saved.unsave(record.id).subscribe({
      next: () => {
        this.entries$.next(this.entries$.value.filter(e => e.record.id !== record.id));
        this.removing$.next(false);
      }, error: () => { this.error$.next('Could not remove recipe.'); this.removing$.next(false); }
    });
  }
  private fail(): void { this.error$.next('Could not load saved recipes.'); this.loading$.next(false); }
}
