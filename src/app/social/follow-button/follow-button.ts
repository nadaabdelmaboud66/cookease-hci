import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { SocialService } from '../../core/services/social';
import { AuthService } from '../../core/services/auth';
import { Follow } from '../../core/models';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-follow-button',
  standalone: true,
  templateUrl: './follow-button.html',
  styleUrl: './follow-button.css'
})
export class FollowButtonComponent implements OnChanges {
  /** The user who can be followed (e.g. the recipe author). */
  @Input({ required: true }) userId!: string;

  @Output() followChanged = new EventEmitter<void>();

  follow: Follow | null = null;
  isBusy: boolean = false;

  constructor(private social: SocialService, private auth: AuthService) {}

  get currentUserId(): string {
    return this.auth.currentUserValue?.id ?? '';
  }

  get isSelf(): boolean {
    return !this.currentUserId || this.currentUserId === this.userId;
  }

  ngOnChanges() {
    this.follow = null;
    if (this.isSelf) { this.isBusy = false; return; }
    const id = this.userId;
    this.isBusy = true;
    this.social.getFollow(this.currentUserId, id).subscribe({
      next: f => { if (this.userId === id) { this.follow = f; this.isBusy = false; } },
      error: () => { if (this.userId === id) this.isBusy = false; }
    });
  }

  toggle() {
    if (this.isBusy || this.isSelf) return;
    this.isBusy = true;
    const existing = this.follow;

    if (existing?.id) {
      this.social.unfollow(existing.id).subscribe({
        next: () => { this.follow = null; this.isBusy = false; this.followChanged.emit(); },
        error: () => { this.isBusy = false; }
      });
    } else {
      this.social.follow(this.currentUserId, this.userId).subscribe({
        next: (created) => { this.follow = created; this.isBusy = false; this.followChanged.emit(); },
        error: () => { this.isBusy = false; }
      });
    }
  }
}
