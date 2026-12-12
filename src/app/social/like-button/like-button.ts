import { Component, Input, OnChanges, signal, computed } from '@angular/core';
import { SocialService } from '../../core/services/social';
import { AuthService } from '../../core/services/auth';
import { Like } from '../../core/models';

@Component({
  selector: 'app-like-button',
  standalone: true,
  templateUrl: './like-button.html',
  styleUrl: './like-button.css'
})
export class LikeButtonComponent implements OnChanges {
  @Input({ required: true }) recipeId!: string;

  likes = signal<Like[]>([]);
  isBusy = signal(false);

  count = computed(() => this.likes().length);
  myLike = computed(() => this.likes().find((l) => l.userId === this.userId) ?? null);

  constructor(private social: SocialService, private auth: AuthService) {}

  private get userId(): string {
    return this.auth.currentUserValue?.id ?? '';
  }

  ngOnChanges() {
    this.social.getLikes(this.recipeId).subscribe((list) => this.likes.set(list));
  }

  toggle() {
    if (this.isBusy() || !this.userId) return;
    this.isBusy.set(true);
    const existing = this.myLike();

    if (existing?.id) {
      this.social.unlike(existing.id).subscribe({
        next: () => {
          this.likes.update((list) => list.filter((l) => l.id !== existing.id));
          this.isBusy.set(false);
        },
        error: () => this.isBusy.set(false)
      });
    } else {
      this.social.like(this.recipeId, this.userId).subscribe({
        next: (created) => {
          this.likes.update((list) => [...list, created]);
          this.isBusy.set(false);
        },
        error: () => this.isBusy.set(false)
      });
    }
  }
}
