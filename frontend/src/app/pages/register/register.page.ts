// frontend/src/app/pages/register/register.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonSpinner } from '@ionic/angular/standalone';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonSpinner],
  template: `
    <ion-header><ion-toolbar><ion-title>Register</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-item><ion-input label="Name" [(ngModel)]="name" name="name"></ion-input></ion-item>
      <ion-item><ion-input label="Email" type="email" [(ngModel)]="email" name="email"></ion-input></ion-item>
      <ion-item><ion-input label="Password" type="password" [(ngModel)]="password" name="password"></ion-input></ion-item>
      <ion-button expand="block" class="ion-margin-top" (click)="submit()" [disabled]="loading">
        <ion-spinner *ngIf="loading" name="dots"></ion-spinner>
        <span *ngIf="!loading">Create account</span>
      </ion-button>
      <p *ngIf="error" style="color: var(--ion-color-danger)">{{ error }}</p>
      <ion-button fill="clear" expand="block" routerLink="/login">Back to login</ion-button>
    </ion-content>
  `,
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  async submit(): Promise<void> {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.register(this.name, this.email, this.password);
      this.router.navigateByUrl('/tabs/movies');
    } catch (e: any) {
      this.error = e?.error?.error || 'Registration failed';
    } finally {
      this.loading = false;
    }
  }
}