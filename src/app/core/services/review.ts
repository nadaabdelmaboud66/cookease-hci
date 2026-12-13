import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Review } from '../models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private apiUrl = 'http://localhost:3000/reviews';
  constructor(private http: HttpClient) {}

  getReviews(recipeId: string): Observable<Review[]> {
    return this.http.get<Review[]>(this.apiUrl).pipe(
      map(list => list.filter(review => String(review.recipeId) === String(recipeId)))
    );
  }
  addReview(review: Review): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, review);
  }
  updateReview(id: string, review: Review): Observable<Review> {
    return this.http.put<Review>(this.apiUrl + '/' + id, review);
  }
  getAverage(reviews: Review[]): number {
    if (reviews.length === 0) return 0;
    let total = 0;
    for (const review of reviews) total += review.rating;
    return total / reviews.length;
  }
}
