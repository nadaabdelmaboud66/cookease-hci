import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { MealPlan } from '../models';

@Injectable({ providedIn: 'root' })
export class MealPlanService {
  private apiUrl = 'http://localhost:3000/mealPlans';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {}

  getMealPlans(userId: string): Observable<MealPlan[]> {
    return this.http.get<MealPlan[]>(this.apiUrl).pipe(
      map(plans => plans.filter(plan => String(plan.userId) === String(userId)))
    );
  }

  getMealPlan(userId: string, weekStart: string): Observable<MealPlan | null> {
    return this.getMealPlans(userId).pipe(
      map(plans => plans.find(plan => plan.weekStart === weekStart) ?? null)
    );
  }

  createMealPlan(mealPlan: Omit<MealPlan, 'id'>): Observable<MealPlan> {
    return this.http.post<MealPlan>(
      this.apiUrl,
      JSON.stringify(mealPlan),
      this.httpOptions
    );
  }

  updateMealPlan(id: string, mealPlan: MealPlan): Observable<MealPlan> {
    return this.http.put<MealPlan>(
      `${this.apiUrl}/${id}`,
      JSON.stringify(mealPlan),
      this.httpOptions
    );
  }

  deleteMealPlan(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions);
  }
}
