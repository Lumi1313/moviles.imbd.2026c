// frontend/src/app/pages/profile/profile.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButton, IonAvatar, IonLabel, IonItem, IonText } from '@ionic/angular/standalone';
import { AuthService } from '../../core/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, IonContent, IonHeader, IonToolbar, IonTitle, IonButton, IonAvatar, IonLabel, IonItem, IonText],
  template: `
    <ion-header><ion-toolbar><ion-title>Profile</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-item>
        <ion-avatar slot="start">
          <img *ngIf="auth.user()?.avatar; else placeholder" [src]="avatarUrl(auth.user()?.avatar!)" />
          <ng-template #placeholder><div style="background:#ccc;width:100%;height:100%"></div></ng-template>
        </ion-avatar>
        <ion-label>
          <h2>{{ auth.user()?.name }}</h2>
          <p>{{ auth.user()?.email }}</p>
        </ion-label>
      </ion-item>
      <input type="file" accept="image/*" (change)="onFile($event)" class="ion-margin-top" />
      <ion-button expand="block" color="danger" class="ion-margin-top" (click)="logout()">Log out</ion-button>
      <ion-text color="danger" *ngIf="error"><p>{{ error }}</p></ion-text>
    </ion-content>
  `,
})
export class ProfilePage {
  error = '';
  constructor(public auth: AuthService, private router: Router) {}

  avatarUrl(path: string): string {
    if (path.startsWith('http')) return path;
    return `${environment.uploadsUrl}${path}`;
  }

  async onFile(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.error = '';
    try { await this.auth.uploadAvatar(file); }
    catch { this.error = 'Upload failed'; }
    finally { input.value = ''; }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}