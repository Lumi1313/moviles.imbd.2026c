// frontend/src/app/pages/movie-detail/movie-detail.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonItem, IonLabel, IonTextarea, IonInput, IonList, IonSpinner, IonText, IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trashOutline, bookmarkOutline } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Movie } from '../../core/models';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonItem, IonLabel, IonTextarea, IonInput, IonList, IonSpinner, IonText, IonIcon],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/movies"></ion-back-button></ion-buttons>
        <ion-title>{{ movie?.title || 'Movie' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="addToWatchlist()" [disabled]="!movie">
            <ion-icon slot="icon-only" name="bookmark-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div *ngIf="loading" style="text-align:center"><ion-spinner name="crescent"></ion-spinner></div>
      <ion-text color="danger" *ngIf="error"><p>{{ error }}</p></ion-text>
      <div *ngIf="movie">
        <img *ngIf="movie.posterPath" [src]="img(movie.posterPath)" style="width:140px;border-radius:8px" />
        <h2>{{ movie.title }}</h2>
        <p>⭐ {{ movie.voteAverage | number:'1.1-1' }} • {{ movie.releaseDate || '—' }}</p>
        <p>{{ movie.overview }}</p>

        <h3>Write a review</h3>
        <ion-item>
          <ion-input type="number" min="1" max="10" label="Rating (1-10)" [(ngModel)]="rating" name="rating"></ion-input>
        </ion-item>
        <ion-item>
          <ion-textarea label="Your review" [(ngModel)]="body" name="body" autoGrow="true"></ion-textarea>
        </ion-item>
        <ion-button expand="block" (click)="submitReview()" [disabled]="submitting">Post review</ion-button>

        <h3>Reviews</h3>
        <ion-list>
          <ion-item *ngFor="let r of movie.reviews">
            <ion-label class="ion-text-wrap">
              <h2>{{ r.user?.name }} — ⭐ {{ r.rating }}</h2>
              <p>{{ r.body }}</p>
            </ion-label>
            <ion-button fill="clear" color="danger" *ngIf="r.userId === auth.user()?.id" (click)="deleteReview(r.id)">
              <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
            </ion-button>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  `,
})
export class MovieDetailPage implements OnInit {
  movie: Movie | null = null;
  loading = true;
  error = '';
  rating = 8;
  body = '';
  submitting = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public auth: AuthService
  ) { addIcons({ trashOutline, bookmarkOutline }); }

  async ngOnInit(): Promise<void> {
    const tmdbId = Number(this.route.snapshot.paramMap.get('tmdbId'));
    if (!tmdbId) { this.router.navigateByUrl('/tabs/movies'); return; }
    await this.reload(tmdbId);
  }

  img(path: string): string {
    return path.startsWith('http') ? path : `https://image.tmdb.org/t/p/w300${path}`;
  }

  private async reload(tmdbId: number): Promise<void> {
    this.loading = true; this.error = '';
    try { this.movie = await this.api.getMovie(tmdbId); }
    catch { this.error = 'Failed to load movie'; }
    finally { this.loading = false; }
  }

  async submitReview(): Promise<void> {
    if (!this.movie) return;
    this.submitting = true; this.error = '';
    try {
      await this.api.createReview(this.movie.id, Number(this.rating), this.body);
      this.body = '';
      this.movie = await this.api.getMovie(this.movie.tmdbId);
    } catch (e: any) {
      this.error = e?.error?.error || 'Failed to post review';
    } finally { this.submitting = false; }
  }

  async deleteReview(id: string): Promise<void> {
    if (!this.movie) return;
    try {
      await this.api.deleteReview(id);
      this.movie = await this.api.getMovie(this.movie.tmdbId);
    } catch { this.error = 'Failed to delete review'; }
  }

  async addToWatchlist(): Promise<void> {
    if (!this.movie) return;
    try { await this.api.addWatchlist(this.movie.id); this.error = ''; }
    catch (e: any) { this.error = e?.error?.error || 'Failed to add'; }
  }
}