import { Component, ChangeDetectionStrategy, Input, OnChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SocialService } from '../../core/services/social';
import { UserService } from '../../core/services/user';
import { AuthService } from '../../core/services/auth';
import { Comment } from '../../core/models';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-comments',
  standalone: true,
  imports: [ReactiveFormsModule, TimeAgoPipe],
  templateUrl: './comments.html',
  styleUrl: './comments.css'
})
export class CommentsComponent implements OnChanges {
  @Input({ required: true }) recipeId!: string;

  comments: Comment[] = [];
  names: Record<string, string> = {};
  isSending: boolean = false;
  errorMessage: string = '';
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
    this.social.getComments(this.recipeId).subscribe({
      next: (comments) => {
        this.users.getUsers().subscribe({
          next: (users) => {
            const map: Record<string, string> = {};
            users.forEach((u) => { if (u.id) map[u.id] = u.username; });
            this.names = map;
            this.comments = comments.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          },
          error: () => { this.errorMessage = 'Could not load comments.'; }
        });
      },
      error: () => { this.errorMessage = 'Could not load comments.'; }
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
    this.isSending = true;
    this.errorMessage = '';
    this.social.addComment(this.recipeId, user.id, value).subscribe({
      next: (created) => {
        this.names = ({ ...this.names, [user.id!]: user.username });
        this.comments = [created, ...this.comments];
        this.form.reset({ text: '' });
        this.isSending = false;
      },
      error: () => {
        this.errorMessage = 'Could not post your comment.';
        this.isSending = false;
      }
    });
  }

  remove(c: Comment) {
    if (!c.id || !this.isMine(c)) return;
    this.social.deleteComment(c.id).subscribe({
      next: () => { this.comments = this.comments.filter((x) => x.id !== c.id); },
      error: () => { this.errorMessage = 'Could not delete the comment.'; }
    });
  }
}
