import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-nutrition-display',
  standalone: true,
  templateUrl: './nutrition-display.html',
  styleUrl: './nutrition-display.css'
})
export class NutritionDisplayComponent {
  @Input() nutrition!: { calories: number; protein: number; carbs: number; fat: number };
}