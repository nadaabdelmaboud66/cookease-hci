import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RecipeFilters } from '../../core/models';

@Component({
  selector: 'app-search-bar', standalone: true, imports: [FormsModule],
  templateUrl: './search-bar.html', styleUrl: './search-bar.css'
})
export class SearchBarComponent {
  @Input() cuisines: string[] = [];
  @Output() filtersChange = new EventEmitter<RecipeFilters>();
  query = '';
  cuisine = '';
  ingredient = '';
  maxTime: number | null = null;

  apply(): void {
    this.filtersChange.emit({ query: this.query, cuisine: this.cuisine,
      ingredient: this.ingredient, maxTime: this.maxTime });
  }
  clear(): void {
    this.query = ''; this.cuisine = ''; this.ingredient = ''; this.maxTime = null;
    this.apply();
  }
}
