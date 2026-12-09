import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../core/models';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './recipe-card.html', 
  styleUrl: './recipe-card.css'
})
export class RecipeCardComponent {
  @Input() recipe!: Recipe;
}