import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { ReviewService } from '../../core/services/review';
import { AuthService } from '../../core/services/auth';
import { UserService } from '../../core/services/user';
import { Review, User } from '../../core/models';

@Component({ selector:'app-reviews', standalone:true, imports:[CommonModule, ReactiveFormsModule],
  templateUrl:'./reviews.html', styleUrl:'./reviews.css' })
export class ReviewsComponent implements OnChanges {
  @Input() recipeId = '';
  reviews$ = new BehaviorSubject<Review[]>([]);
  users$ = new BehaviorSubject<User[]>([]);
  loading$ = new BehaviorSubject<boolean>(true);
  busy$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string>('');
  stars = [1, 2, 3, 4, 5];
  form: FormGroup;
  constructor(private fb: FormBuilder, private service: ReviewService,
    private auth: AuthService, private users: UserService) {
    this.form = this.fb.group({
      rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      text: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(300)]]
    });
  }
  ngOnChanges(): void {
    const id = this.recipeId;
    this.loading$.next(true); this.error$.next(''); this.busy$.next(false);
    this.reviews$.next([]); this.form.reset({rating:0, text:''});
    this.users.getUsers().subscribe({ next: users => this.users$.next(users), error: () => this.users$.next([]) });
    this.service.getReviews(id).subscribe({
      next: reviews => {
        if (this.recipeId !== id) return;
        this.reviews$.next(reviews);
        const mine = this.myReview(reviews);
        if (mine) this.form.reset({rating:mine.rating, text:mine.text});
        this.loading$.next(false);
      }, error: () => { if (this.recipeId === id) this.error$.next('Could not load reviews. Please reload this page.'); }
    });
  }
  myReview(reviews: Review[]): Review | undefined {
    return reviews.find(r => String(r.userId) === String(this.auth.currentUserValue?.id));
  }
  average(reviews: Review[]): number { return this.service.getAverage(reviews); }
  username(id: string, users: User[]): string {
    return users.find(u => String(u.id) === String(id))?.username || 'CookEase user';
  }
  submit(): void {
    const user = this.auth.currentUserValue;
    const id = this.recipeId;
    const rating = Number(this.form.value.rating);
    const text = String(this.form.value.text || '').trim();
    if (!user?.id || !id || this.loading$.value || this.busy$.value) return;
    if (this.form.invalid || text.length < 2) { this.form.markAllAsTouched(); return; }
    const mine = this.myReview(this.reviews$.value);
    const review: Review = { recipeId:id, userId:user.id, rating, text, createdAt:new Date().toISOString() };
    if (mine?.id) review.id = mine.id;
    this.busy$.next(true); this.error$.next('');
    const request = mine?.id ? this.service.updateReview(mine.id, review) : this.service.addReview(review);
    request.subscribe({
      next: result => {
        if (this.recipeId !== id) return;
        this.reviews$.next([result, ...this.reviews$.value.filter(r => String(r.userId) !== String(user.id))]);
        this.busy$.next(false); this.form.reset({rating:result.rating, text:result.text});
      }, error: () => {
        if (this.recipeId !== id) return;
        this.error$.next('Could not save your review. Try again.'); this.busy$.next(false);
      }
    });
  }
}
