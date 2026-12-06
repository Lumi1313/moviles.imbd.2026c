// frontend/src/app/pages/movies/movies.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonSearchbar,
  IonList, IonItem, IonLabel, IonThumbnail, IonSpinner, IonText
} from '@ionic/angular/standalone';
import { ApiService } from '../../core/api.service';
import { MovieSummary } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, IonHeader, IonToolbar, IonTitle, IonSearchbar, IonList, IonItem, IonLabel, IonThumbnail, IonSpinner, IonText],
  template: `
    <ion-header><ion-toolbar><ion-title>Movies</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <ion-searchbar placeholder="Search movies..." debounce="400" (ionInput)="onSearch($event)"></ion-searchbar>
      <div class="ion-padding" *ngIf="loading" style="text-align:center"><ion-spinner name="crescent"></ion-spinner></div>
      <ion-text color="danger" class="ion-padding" *ngIf="error"><p>{{ error }}</p></ion-text>
      <ion-list>
        <ion-item *ngFor="let m of movies" button (click)="open(m)">
          <ion-thumbnail slot="start" *ngIf="m.posterPath">
            <img [src]="img(m.posterPath)" alt="" />
          </ion-thumbnail>
          <ion-label>
            <h2>{{ m.title }}</h2>
            <p>{{ m.releaseDate || '—' }} • ⭐ {{ m.voteAverage | number:'1.1-1' }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
})
export class MoviesPage implements OnInit {
  movies: MovieSummary[] = [];
  loading = false;
  error = '';
  private lastQuery = '';

  constructor(private api: ApiService, private router: Router) {}

  async ngOnInit(): Promise<void> { await this.loadPopular(); }

  img(path: string): string {
    return path.startsWith('http') ? path : `https://image.tmdb.org/t/p/w200${path}`;
  }

  async loadPopular(): Promise<void> {
    this.loading = true; this.error = '';
    try { this.movies = await this.api.popularMovies(); }
    catch { this.error = 'Failed to load movies'; }
    finally { this.loading = false; }
  }

  async onSearch(ev: CustomEvent): Promise<void> {
    const q = (ev.detail as any).value?.trim() ?? '';
    if (!q) { await this.loadPopular(); return; }
    if (q === this.lastQuery) return;
    this.lastQuery = q;
    this.loading = true; this.error = '';
    try { this.movies = await this.api.searchMovies(q); }
    catch { this.error = 'Search failed'; }
    finally { this.loading = false; }
  }

  async open(m: MovieSummary): Promise<void> {
    try {
      await this.api.ensureMovie(m);
      this.router.navigateByUrl(`/tabs/movies/${m.tmdbId}`);
    } catch { this.error = 'Could not open movie'; }
  }
}