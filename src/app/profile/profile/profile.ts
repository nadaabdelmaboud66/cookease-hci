import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BehaviorSubject, Subscription } from 'rxjs';
import { User, Recipe } from '../../core/models';
import { AuthService } from '../../core/services/auth';
import { UserService } from '../../core/services/user';
import { RecipeService } from '../../core/services/recipe';
import { SocialService } from '../../core/services/social';
import { RecipeCardComponent } from '../../recipes/recipe-card/recipe-card';
import { FollowButtonComponent } from '../../social/follow-button/follow-button';

@Component({ changeDetection: ChangeDetectionStrategy.Eager,
  selector:'app-profile', standalone:true,
  imports:[CommonModule, RouterLink, RecipeCardComponent, FollowButtonComponent, ReactiveFormsModule],
  templateUrl:'./profile.html', styleUrl:'./profile.css' })
export class ProfileComponent implements OnInit, OnDestroy {
  user$ = new BehaviorSubject<User | null>(null);
  recipes$ = new BehaviorSubject<Recipe[]>([]);
  followers$ = new BehaviorSubject<string[]>([]);
  following$ = new BehaviorSubject<string[]>([]);
  users$ = new BehaviorSubject<User[]>([]);
  error$ = new BehaviorSubject<string>('');
  loading$ = new BehaviorSubject<boolean>(true);
  recipesLoading$ = new BehaviorSubject<boolean>(true);
  socialLoading$ = new BehaviorSubject<boolean>(true);
  userId = '';
  editing = false;
  saving$ = new BehaviorSubject<boolean>(false);
  editForm: FormGroup;
  private paramsSub?: Subscription;
  constructor(private route: ActivatedRoute, private auth: AuthService,
    private users: UserService, private recipes: RecipeService, private social: SocialService, private fb: FormBuilder) {
    this.editForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
      bio: ['', Validators.maxLength(300)], avatar: ['', Validators.pattern('https?://.+')]
    });
  }
  ngOnInit(): void {
    this.paramsSub = this.route.params.subscribe(params => {
      this.userId = params['id'] || this.auth.currentUserValue?.id || '';
      this.load();
    });
  }
  ngOnDestroy(): void { this.paramsSub?.unsubscribe(); }
  load(): void {
    const id = this.userId;
    this.editing = false; this.saving$.next(false);
    this.user$.next(null); this.recipes$.next([]); this.followers$.next([]); this.following$.next([]);
    this.error$.next(''); this.loading$.next(true); this.recipesLoading$.next(true);
    if (!id) { this.fail('No user selected.'); this.loading$.next(false); return; }
    this.users.getUserById(id).subscribe({
      next: user => {
        if (this.userId !== id) return;
        this.user$.next(user); this.loading$.next(false);
      }, error: () => { if (this.userId === id) { this.fail('Profile not found.'); this.loading$.next(false); } }
    });
    this.recipes.getByAuthor(id).subscribe({
      next: recipes => { if (this.userId === id) { this.recipes$.next(recipes); this.recipesLoading$.next(false); } },
      error: () => { if (this.userId === id) { this.fail('Could not load recipes.'); this.recipesLoading$.next(false); } }
    });
    this.users.getUsers().subscribe({next: users => this.users$.next(users), error: () => this.fail('Could not load usernames.')});
    this.loadConnections();
  }
  loadConnections(): void {
    const id = this.userId;
    this.socialLoading$.next(true);
    this.social.getFollowers(id).subscribe({
      next: follows => {
        if (this.userId !== id) return;
        this.followers$.next(follows.map(f => f.followerId));
        this.social.getFollowing(id).subscribe({
          next: following => { if (this.userId === id) { this.following$.next(following.map(f => f.followingId)); this.socialLoading$.next(false); } },
          error: () => { if (this.userId === id) this.fail('Could not load following.'); }
        });
      }, error: () => { if (this.userId === id) this.fail('Could not load followers.'); }
    });
  }
  startEdit(user: User): void {
    if (!this.isOwnProfile) return;
    this.editForm.reset({ username:user.username, bio:user.bio || '', avatar:user.avatar || '' });
    this.editing = true;
  }
  saveProfile(): void {
    const id = this.userId;
    const username = String(this.editForm.value.username || '').trim();
    if (!this.isOwnProfile || this.saving$.value) return;
    if (this.editForm.invalid || username.length < 2) { this.editForm.markAllAsTouched(); return; }
    this.saving$.next(true); this.error$.next('');
    this.users.updateProfile(id, username, String(this.editForm.value.bio || '').trim(),
      String(this.editForm.value.avatar || '').trim()).subscribe({
      next: user => {
        this.auth.refreshProfile(user);
        if (this.userId !== id) return;
        this.editing = false; this.saving$.next(false); this.user$.next(user);
      }, error: () => { if (this.userId === id) { this.saving$.next(false); this.fail('Could not update profile.'); } }
    });
  }
  username(id: string, users: User[]): string { return users.find(u => String(u.id) === String(id))?.username || 'CookEase user'; }
  get isOwnProfile(): boolean { return this.userId === this.auth.currentUserValue?.id; }
  private fail(message: string): void { this.error$.next(message); }
}
