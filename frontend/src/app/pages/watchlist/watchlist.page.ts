// frontend/src/app/pages/watchlist/watchlist.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonList, IonItem, IonLabel,
  IonThumbnail, IonButton, IonSpinner, IonText, IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { ApiService } from '../../core/api.service';
import { WatchlistItem } from '../../core/models';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule, IonContent, IonHeader, IonToolbar, IonTitle, IonList, IonItem, IonLabel, IonThumbnail, IonButton, IonSpinner, IonText, IonIcon],
  template: `
    <ion-header><ion-toolbar><ion-title>Watchlist</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <div *ngIf="loading" class="ion-padding" style="text-align:center"><ion-spinner name="crescent"></ion-spinner></div>
      <ion-text color="danger" class="ion-padding" *ngIf="error"><p>{{ error }}</p></ion-text>
      <ion-text class="ion-padding" *ngIf="!loading && items.length === 0"><p>No movies yet.</p></ion-text>
      <ion-list>
        <ion-item *ngFor="let it of items">
          <ion-thumbnail slot="start" *ngIf="it.movie.posterPath">
            <img [src]="img(it.movie.posterPath)" alt="" />
          </ion-thumbnail>
          <ion-label (click)="open(it)"><h2>{{ it.movie.title }}</h2><p>{{ it.movie.releaseDate || '—' }}</p></ion-label>
          <ion-button fill="clear" color="danger" (click)="remove(it)">
            <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
          </ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
})
export class WatchlistPage implements OnInit {
  items: WatchlistItem[] = [];
  loading = true;
  error = '';

  constructor(private api: ApiService, private router: Router) { addIcons({ trashOutline }); }

  async ngOnInit(): Promise<void> { await this.load(); }

  img(path: string): string {
    return path.startsWith('http') ? path : `https://image.tmdb.org/t/p/w200${path}`;
  }

  async load(): Promise<void> {
    this.loading = true; this.error = '';
    try { this.items = await this.api.listWatchlist(); }
    catch { this.error = 'Failed to load watchlist'; }
    finally { this.loading = false; }
  }

  open(item: WatchlistItem): void {
    this.router.navigateByUrl(`/tabs/movies/${item.movie.tmdbId}`);
  }

  async remove(item: WatchlistItem): Promise<void> {
    try { await this.api.removeWatchlist(item.id); await this.load(); }
    catch { this.error = 'Failed to remove'; }
  }
}