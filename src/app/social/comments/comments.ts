import { Component, Input, OnChanges, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { SocialService } from '../../core/services/social';
import { UserService } from '../../core/services/user';
import { AuthService } from '../../core/services/auth';
import { Comment } from '../../core/models';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-comments',
  standalone: true,
  imports: [ReactiveFormsModule, TimeAgoPipe],
  templateUrl: './comments.html',
  styleUrl: './comments.css'
})
export class CommentsComponent implements OnChanges {
  @Input({ required: true }) recipeId!: string;

  comments = signal<Comment[]>([]);
  names = signal<Record<string, string>>({});
  isSending = signal(false);
  errorMessage = signal('');
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private social: SocialService,
    private users: UserService,
    private auth: AuthService
  ) {
    this.form = this.fb.group({
      text: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(300)]]
    });
  }

  get text() {
    return this.form.get('text')!;
  }

  ngOnChanges() {
    forkJoin({
      comments: this.social.getComments(this.recipeId),
      users: this.users.getUsers()
    }).subscribe({
      next: ({ comments, users }) => {
        const map: Record<string, string> = {};
        users.forEach((u) => { if (u.id) map[u.id] = u.username; });
        this.names.set(map);
        this.comments.set(comments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      error: () => this.errorMessage.set('Could not load comments.')
    });
  }

  isMine(c: Comment): boolean {
    return c.userId === this.auth.currentUserValue?.id;
  }

  submit() {
    const user = this.auth.currentUserValue;
    const value = (this.text.value as string).trim();
    if (!user?.id || this.form.invalid || !value) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSending.set(true);
    this.errorMessage.set('');
    this.social.addComment(this.recipeId, user.id, value).subscribe({
      next: (created) => {
        this.names.update((m) => ({ ...m, [user.id!]: user.username }));
        this.comments.update((list) => [created, ...list]);
        this.form.reset({ text: '' });
        this.isSending.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not post your comment.');
        this.isSending.set(false);
      }
    });
  }

  remove(c: Comment) {
    if (!c.id || !this.isMine(c)) return;
    this.social.deleteComment(c.id).subscribe({
      next: () => this.comments.update((list) => list.filter((x) => x.id !== c.id)),
      error: () => this.errorMessage.set('Could not delete the comment.')
    });
  }
}
