import { Component, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Observable, switchMap } from 'rxjs';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Shared components
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

import { UsersService, User } from '../../../core/services/users.service';

@Component({
  selector: 'app-user-detail',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    LoadingComponent
  ],
  template: `
    <div class="user-detail-container" *ngIf="user$ | async as user">
      <div class="header">
        <button 
          mat-icon-button 
          (click)="goBack()"
          class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>User Details</h1>
      </div>

      <mat-card class="user-detail-card">
        <mat-card-header>
          <mat-card-title>{{ user.name }}</mat-card-title>
          <mat-card-subtitle>@{{ user.username }}</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="details-grid">
            <div class="detail-section">
              <h3>Contact Information</h3>
              <div class="detail-item">
                <mat-icon>email</mat-icon>
                <span>{{ user.email }}</span>
              </div>
              <div class="detail-item">
                <mat-icon>phone</mat-icon>
                <span>{{ user.phone }}</span>
              </div>
              <div class="detail-item">
                <mat-icon>language</mat-icon>
                <span>{{ user.website }}</span>
              </div>
            </div>

            <div class="detail-section">
              <h3>Company</h3>
              <div class="detail-item">
                <mat-icon>business</mat-icon>
                <span>{{ user.company.name }}</span>
              </div>
              <div class="company-info">
                <p><strong>Catchphrase:</strong> {{ user.company.catchPhrase }}</p>
                <p><strong>Business:</strong> {{ user.company.bs }}</p>
              </div>
            </div>

            <div class="detail-section">
              <h3>Address</h3>
              <div class="address-info">
                <p>{{ user.address.street }}, {{ user.address.suite }}</p>
                <p>{{ user.address.city }} - {{ user.address.zipcode }}</p>
              </div>
            </div>
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="goBack()">
            Back to Users
          </button>
        </mat-card-actions>
      </mat-card>
    </div>

    <app-loading *ngIf="!(user$ | async)"></app-loading>
  `,
  styles: [`
    .user-detail-container {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .header {
      display: flex;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1rem;
    }
    
    .back-button {
      background-color: rgba(0,0,0,0.04);
    }
    
    .user-detail-card {
      width: 100%;
    }
    
    .details-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
      margin-top: 1rem;
    }
    
    .detail-section {
      border-bottom: 1px solid rgba(0,0,0,0.1);
      padding-bottom: 1rem;
    }
    
    .detail-section:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    
    .detail-section h3 {
      color: rgba(0,0,0,0.7);
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }
    
    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }
    
    .detail-item mat-icon {
      color: rgba(0,0,0,0.5);
      font-size: 1.2rem;
    }
    
    .company-info p,
    .address-info p {
      margin: 0.5rem 0;
      color: rgba(0,0,0,0.7);
    }
    
    @media (min-width: 768px) {
      .details-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .detail-section:last-child {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 600px) {
      .user-detail-container {
        padding: 1rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserDetailComponent implements OnInit {
  user$: Observable<User>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private usersService: UsersService
  ) {
    // 🎯 switchMap pattern - reactive routing
    this.user$ = this.route.params.pipe(
      switchMap(params => this.usersService.getUserById(+params['id']))
    );
  }

  ngOnInit(): void {}

  goBack(): void {
    this.router.navigate(['/users']);
  }
}