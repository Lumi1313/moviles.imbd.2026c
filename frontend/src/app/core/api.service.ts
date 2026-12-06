// frontend/src/app/core/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Movie, MovieSummary, Review, WatchlistItem } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  searchMovies(q: string): Promise<MovieSummary[]> {
    const params = new HttpParams().set('q', q);
    return firstValueFrom(
      this.http.get<{ results: MovieSummary[] }>(`${environment.apiUrl}/movies/search`, { params })
    ).then((r) => r.results);
  }

  popularMovies(): Promise<MovieSummary[]> {
    return firstValueFrom(
      this.http.get<{ results: MovieSummary[] }>(`${environment.apiUrl}/movies/popular`)
    ).then((r) => r.results);
  }

  ensureMovie(m: MovieSummary): Promise<Movie> {
    return firstValueFrom(this.http.post<Movie>(`${environment.apiUrl}/movies/ensure`, m));
  }

  getMovie(tmdbId: number): Promise<Movie> {
    return firstValueFrom(this.http.get<Movie>(`${environment.apiUrl}/movies/${tmdbId}`));
  }

  createReview(movieId: string, rating: number, body: string): Promise<Review> {
    return firstValueFrom(
      this.http.post<Review>(`${environment.apiUrl}/reviews`, { movieId, rating, body })
    );
  }

  deleteReview(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${environment.apiUrl}/reviews/${id}`));
  }

  listWatchlist(): Promise<WatchlistItem[]> {
    return firstValueFrom(this.http.get<WatchlistItem[]>(`${environment.apiUrl}/watchlist`));
  }

  addWatchlist(movieId: string): Promise<WatchlistItem> {
    return firstValueFrom(
      this.http.post<WatchlistItem>(`${environment.apiUrl}/watchlist`, { movieId })
    );
  }

  removeWatchlist(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${environment.apiUrl}/watchlist/${id}`));
  }
}