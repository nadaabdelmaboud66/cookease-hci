import { Component, Input, OnChanges, signal } from '@angular/core';
import { SocialService } from '../../core/services/social';
import { AuthService } from '../../core/services/auth';
import { Follow } from '../../core/models';

@Component({
  selector: 'app-follow-button',
  standalone: true,
  templateUrl: './follow-button.html',
  styleUrl: './follow-button.css'
})
export class FollowButtonComponent implements OnChanges {
  /** The user who can be followed (e.g. the recipe author). */
  @Input({ required: true }) userId!: string;

  follow = signal<Follow | null>(null);
  isBusy = signal(false);

  constructor(private social: SocialService, private auth: AuthService) {}

  get currentUserId(): string {
    return this.auth.currentUserValue?.id ?? '';
  }

  get isSelf(): boolean {
    return !this.currentUserId || this.currentUserId === this.userId;
  }

  ngOnChanges() {
    if (this.isSelf) return;
    this.social.getFollow(this.currentUserId, this.userId).subscribe((f) => this.follow.set(f));
  }

  toggle() {
    if (this.isBusy() || this.isSelf) return;
    this.isBusy.set(true);
    const existing = this.follow();

    if (existing?.id) {
      this.social.unfollow(existing.id).subscribe({
        next: () => { this.follow.set(null); this.isBusy.set(false); },
        error: () => this.isBusy.set(false)
      });
    } else {
      this.social.follow(this.currentUserId, this.userId).subscribe({
        next: (created) => { this.follow.set(created); this.isBusy.set(false); },
        error: () => this.isBusy.set(false)
      });
    }
  }
}
