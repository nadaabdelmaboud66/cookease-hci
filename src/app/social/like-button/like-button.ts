import { Component, ChangeDetectionStrategy, Input, OnChanges } from '@angular/core';
import { SocialService } from '../../core/services/social';
import { AuthService } from '../../core/services/auth';
import { Like } from '../../core/models';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-like-button',
  standalone: true,
  templateUrl: './like-button.html',
  styleUrl: './like-button.css'
})
export class LikeButtonComponent implements OnChanges {
  @Input({ required: true }) recipeId!: string;

  likes: Like[] = [];
  isBusy: boolean = false;

  count(): number { return this.likes.length; }
  myLike(): Like | null { return this.likes.find((l) => l.userId === this.userId) ?? null; }

  constructor(private social: SocialService, private auth: AuthService) {}

  private get userId(): string {
    return this.auth.currentUserValue?.id ?? '';
  }

  ngOnChanges() {
    this.social.getLikes(this.recipeId).subscribe((list) => { this.likes = list; });
  }

  toggle() {
    if (this.isBusy || !this.userId) return;
    this.isBusy = true;
    const existing = this.myLike();

    if (existing?.id) {
      this.social.unlike(existing.id).subscribe({
        next: () => {
          this.likes = this.likes.filter((l) => l.id !== existing.id);
          this.isBusy = false;
        },
        error: () => { this.isBusy = false; }
      });
    } else {
      this.social.like(this.recipeId, this.userId).subscribe({
        next: (created) => {
          this.likes = [...this.likes, created];
          this.isBusy = false;
        },
        error: () => { this.isBusy = false; }
      });
    }
  }
}
