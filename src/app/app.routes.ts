import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { FeedComponent } from './recipes/feed/feed';
import { authGuard } from './core/guards/auth-guard';
import { RecipeDetailsComponent } from './recipes/recipe-details/recipe-details';
import { RecipeFormComponent } from './recipes/recipe-form/recipe-form';
import { SavedRecipesComponent } from './saved/saved-recipes/saved-recipes';
import { ProfileComponent } from './profile/profile/profile';
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'feed', component: FeedComponent, canActivate: [authGuard] },
  { path: 'recipes/new', component: RecipeFormComponent, canActivate: [authGuard] },
  { path: 'recipes/:id/edit', component: RecipeFormComponent, canActivate: [authGuard] },
  { path: 'recipes/:id', component: RecipeDetailsComponent, canActivate: [authGuard] },
  { path: 'saved', component: SavedRecipesComponent, canActivate: [authGuard] },
  { path: 'planner', component: FeedComponent, canActivate: [authGuard] },
  { path: 'shopping-list', component: FeedComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'profile/:id', component: ProfileComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
