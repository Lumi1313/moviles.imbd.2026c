// frontend/src/app/core/models.ts
export interface User { id: string; email: string; name: string; avatar?: string | null; }
export interface AuthResponse { token: string; user: User; }
export interface MovieSummary {
  tmdbId: number; title: string; overview: string;
  posterPath?: string | null; backdropPath?: string | null;
  releaseDate?: string | null; voteAverage: number;
}
export interface Review {
  id: string; rating: number; body: string; createdAt: string;
  userId: string; movieId: string;
  user?: { id: string; name: string; avatar?: string | null };
}
export interface Movie extends MovieSummary {
  id: string; reviews?: Review[];
}
export interface WatchlistItem { id: string; createdAt: string; movie: Movie; }