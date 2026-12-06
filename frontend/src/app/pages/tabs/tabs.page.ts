// frontend/src/app/pages/tabs/tabs.page.ts
import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, bookmarkOutline, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonicModule],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="movies">
          <ion-icon name="film-outline"></ion-icon>
          <ion-label>Movies</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="watchlist">
          <ion-icon name="bookmark-outline"></ion-icon>
          <ion-label>Watchlist</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile">
          <ion-icon name="person-outline"></ion-icon>
          <ion-label>Profile</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() { addIcons({ filmOutline, bookmarkOutline, personOutline }); }
}