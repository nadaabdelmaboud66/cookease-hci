import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Comment, Follow, Like } from '../models';

// NOTE: lists are filtered client-side because json-server v1 coerces numeric-looking
// query values ("1") to numbers, so ?recipeId=1 never matches string ids.
@Injectable({ providedIn: 'root' })
export class SocialService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // ---------- Follow / Unfollow ----------
  getFollowers(userId: string): Observable<Follow[]> {
    return this.http
      .get<Follow[]>(`${this.baseUrl}/follows`)
      .pipe(map((list) => list.filter((f) => String(f.followingId) === String(userId))));
  }

  getFollowing(userId: string): Observable<Follow[]> {
    return this.http
      .get<Follow[]>(`${this.baseUrl}/follows`)
      .pipe(map((list) => list.filter((f) => String(f.followerId) === String(userId))));
  }

  /** Returns the Follow record if followerId already follows followingId, otherwise null. */
  getFollow(followerId: string, followingId: string): Observable<Follow | null> {
    return this.http.get<Follow[]>(`${this.baseUrl}/follows`).pipe(
      map((list) =>
        list.find(
          (f) => String(f.followerId) === String(followerId) && String(f.followingId) === String(followingId)
        ) ?? null
      )
    );
  }

  follow(followerId: string, followingId: string): Observable<Follow> {
    return this.http.post<Follow>(`${this.baseUrl}/follows`, { followerId, followingId });
  }

  unfollow(followId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/follows/${followId}`);
  }

  // ---------- Likes ----------
  getLikes(recipeId: string): Observable<Like[]> {
    return this.http
      .get<Like[]>(`${this.baseUrl}/likes`)
      .pipe(map((list) => list.filter((l) => String(l.recipeId) === String(recipeId))));
  }

  like(recipeId: string, userId: string): Observable<Like> {
    return this.http.post<Like>(`${this.baseUrl}/likes`, { recipeId, userId });
  }

  unlike(likeId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/likes/${likeId}`);
  }

  // ---------- Comments ----------
  getComments(recipeId: string): Observable<Comment[]> {
    return this.http
      .get<Comment[]>(`${this.baseUrl}/comments`)
      .pipe(map((list) => list.filter((c) => String(c.recipeId) === String(recipeId))));
  }

  addComment(recipeId: string, userId: string, text: string): Observable<Comment> {
    const comment: Comment = { recipeId, userId, text, createdAt: new Date().toISOString() };
    return this.http.post<Comment>(`${this.baseUrl}/comments`, comment);
  }

  deleteComment(commentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/comments/${commentId}`);
  }
}
