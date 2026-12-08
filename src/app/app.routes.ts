import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { FeedComponent } from './recipes/feed/feed';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'feed', component: FeedComponent, canActivate: [authGuard] },
  { path: 'recipes/new', component: FeedComponent, canActivate: [authGuard] },
  { path: 'recipes/:id', component: FeedComponent, canActivate: [authGuard] },
  { path: 'saved', component: FeedComponent, canActivate: [authGuard] },
  { path: 'planner', component: FeedComponent, canActivate: [authGuard] },
  { path: 'shopping-list', component: FeedComponent, canActivate: [authGuard] },
  { path: 'profile', component: FeedComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
