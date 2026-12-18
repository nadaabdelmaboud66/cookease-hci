import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../core/models';
import { CookTimePipe } from '../../shared/pipes/cook-time.pipe';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';
import { ImgFallbackDirective } from '../../shared/directives/img-fallback.directive';
import { CookTimeBadgeDirective } from '../../shared/directives/cook-time-badge.directive';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [RouterLink,CookTimePipe,TruncatePipe,ImgFallbackDirective,CookTimeBadgeDirective],
  templateUrl: './recipe-card.html',
  styleUrl: './recipe-card.css'
})
export class RecipeCardComponent {
  @Input() recipe!: Recipe;
}
