// frontend/src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'tabs/movies', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage), canActivate: [guestGuard] },
  { path: 'register', loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage), canActivate: [guestGuard] },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: '', redirectTo: 'movies', pathMatch: 'full' },
      { path: 'movies', loadComponent: () => import('./pages/movies/movies.page').then((m) => m.MoviesPage) },
      { path: 'movies/:tmdbId', loadComponent: () => import('./pages/movie-detail/movie-detail.page').then((m) => m.MovieDetailPage) },
      { path: 'watchlist', loadComponent: () => import('./pages/watchlist/watchlist.page').then((m) => m.WatchlistPage) },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage) },
    ],
  },
  { path: '**', redirectTo: 'tabs/movies' },
];