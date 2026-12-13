import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { SavedRecipeService } from '../../core/services/saved-recipe';
import { AuthService } from '../../core/services/auth';
import { SavedRecipe } from '../../core/models';

@Component({ selector:'app-save-button', standalone:true, imports:[CommonModule],
  templateUrl:'./save-button.html', styleUrl:'./save-button.css' })
export class SaveButtonComponent implements OnChanges {
  @Input() recipeId = '';
  saved$ = new BehaviorSubject<SavedRecipe | null>(null);
  busy$ = new BehaviorSubject<boolean>(true);
  error$ = new BehaviorSubject<string>('');
  constructor(private saved: SavedRecipeService, private auth: AuthService) {}

  ngOnChanges(): void {
    const userId = this.auth.currentUserValue?.id;
    const recipeId = this.recipeId;
    this.saved$.next(null); this.error$.next(''); this.busy$.next(true);
    if (!userId || !recipeId) return;
    this.saved.getSavedRecipes(userId).subscribe({
      next: list => {
        if (this.recipeId !== recipeId) return;
        this.saved$.next(list.find(item => String(item.recipeId) === String(recipeId)) || null);
        this.busy$.next(false);
      },
      error: () => { if (this.recipeId === recipeId) this.error$.next('Could not check saved status.'); }
    });
  }
  toggle(): void {
    const userId = this.auth.currentUserValue?.id;
    const recipeId = this.recipeId;
    if (!userId || !recipeId || this.busy$.value) return;
    this.busy$.next(true); this.error$.next('');
    const existing = this.saved$.value;
    if (existing?.id) {
      this.saved.unsave(existing.id).subscribe({
        next: () => this.finish(recipeId, null), error: () => this.fail(recipeId)
      });
    } else {
      this.saved.save(userId, recipeId).subscribe({
        next: item => this.finish(recipeId, item), error: () => this.fail(recipeId)
      });
    }
  }
  private finish(recipeId: string, item: SavedRecipe | null): void {
    if (this.recipeId !== recipeId) return;
    this.saved$.next(item); this.busy$.next(false);
  }
  private fail(recipeId: string): void {
    if (this.recipeId !== recipeId) return;
    this.error$.next('Could not update saved recipe. Try again.'); this.busy$.next(false);
  }
}
