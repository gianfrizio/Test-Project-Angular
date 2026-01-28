import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Shared components
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { SearchComponent } from '../../shared/components/search/search.component';

import { UsersService, User, UserFilters } from '../../core/services/users.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-users',
  imports: [
    CommonModule, 
    RouterModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule,
    LoadingComponent,
    SearchComponent
  ],
  template: `
    <div class="users-container">
      <div class="users-header">
        <h1>Users Dashboard</h1>
        <app-search 
          (searchChange)="onSearchChange($event)">
        </app-search>
      </div>

      <!-- 🎯 Loading state -->
      <app-loading *ngIf="loading$ | async"></app-loading>

      <!-- 🎯 Users list -->
      <div class="users-grid" *ngIf="!(loading$ | async)">
        <mat-card 
          *ngFor="let user of filteredUsers$ | async; trackBy: trackByUserId" 
          class="user-card"
          [routerLink]="['/users', user.id]">
          
          <mat-card-header>
            <mat-card-title>{{ user.name }}</mat-card-title>
            <mat-card-subtitle>@{{ user.username }}</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <div class="user-info">
              <div class="info-item">
                <mat-icon>email</mat-icon>
                <span>{{ user.email }}</span>
              </div>
              <div class="info-item">
                <mat-icon>phone</mat-icon>
                <span>{{ user.phone }}</span>
              </div>
              <div class="info-item">
                <mat-icon>business</mat-icon>
                <span>{{ user.company.name }}</span>
              </div>
            </div>
          </mat-card-content>

          <mat-card-actions>
            <button mat-button color="primary">
              View Details
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- 🎯 Pagination -->
      <div class="pagination" *ngIf="!(loading$ | async)">
        <button 
          mat-raised-button 
          (click)="previousPage()"
          [disabled]="(filters$ | async)?.page === 1">
          Previous
        </button>
        
        <span class="page-info">
          Page {{ (filters$ | async)?.page }}
        </span>
        
        <button 
          mat-raised-button 
          color="primary"
          (click)="nextPage()">
          Next
        </button>
      </div>
    </div>
  `,
  styles: [`
    .users-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 2rem auto;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      backdrop-filter: blur(20px);
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      animation: slideInUp 0.8s ease-out;
      position: relative;
    }
    
    @keyframes slideInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .users-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
      animation: slideInDown 0.6s ease-out 0.2s both;
      position: relative;
      z-index: 2;
    }
    
    @keyframes slideInDown {
      from {
        opacity: 0;
        transform: translateY(-30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .users-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(45deg, #bed4ee, #c8c0f0, #d5c6f5);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
      position: relative;
    }
    
    .users-header h1::after {
      content: '';
      position: absolute;
      bottom: -5px;
      left: 0;
      width: 50%;
      height: 3px;
      background: linear-gradient(45deg, #bed4ee, #c8c0f0, #d5c6f5);
      border-radius: 2px;
      animation: expandWidth 1s ease-out 0.8s both;
    }
    
    @keyframes expandWidth {
      from { width: 0; }
      to { width: 50%; }
    }
    
    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
      animation: fadeInUp 1s ease-out 0.4s both;
    }
    
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(40px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .user-card {
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05));
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 20px;
      overflow: hidden;
      position: relative;
      animation: slideInCard 0.6s ease-out;
      animation-fill-mode: both;
      height: 320px;
      display: flex;
      flex-direction: column;
    }
    
    @keyframes slideInCard {
      from {
        opacity: 0;
        transform: translateY(30px) rotateX(10deg);
      }
      to {
        opacity: 1;
        transform: translateY(0) rotateX(0deg);
      }
    }
    
    .user-card:nth-child(odd) { animation-delay: 0.1s; }
    .user-card:nth-child(even) { animation-delay: 0.2s; }
    
    .user-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.6s;
    }
    
    .user-card:hover::before {
      left: 100%;
    }
    
    .user-card:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      border: 1px solid rgba(102, 126, 234, 0.4);
    }
    
    .user-card mat-card-header {
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
      padding: 1.5rem;
      margin: -16px -16px 16px -16px;
      position: relative;
    }
    
    .user-card mat-card-header::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, #667eea, #764ba2);
    }
    
    .user-card mat-card-title {
      font-size: 1.4rem !important;
      font-weight: 600 !important;
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0 !important;
    }
    
    .user-card mat-card-subtitle {
      color: rgba(102, 126, 234, 0.8) !important;
      font-weight: 500 !important;
      font-size: 1rem !important;
      margin-top: 0.5rem !important;
    }
    
    .user-card mat-card-content {
      padding: 0.5rem 1.5rem !important;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
    }
    
    .user-info {
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
    }
    
    .info-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 0.95rem;
      color: rgba(0,0,0,0.8);
      transition: all 0.3s ease;
      padding: 0.5rem;
      border-radius: 8px;
      position: relative;
    }
    
    .info-item:hover {
      background: rgba(102, 126, 234, 0.1);
      transform: translateX(5px);
      color: #667eea;
    }
    
    .info-item mat-icon {
      font-size: 1.2rem;
      width: 1.2rem;
      height: 1.2rem;
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      transition: transform 0.3s ease;
    }
    
    .info-item:hover mat-icon {
      transform: scale(1.2) rotate(5deg);
    }
    
    .user-card mat-card-actions {
      padding: 1rem 1.5rem 1.5rem 1.5rem !important;
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05));
      margin: -20px -16px -16px -16px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 60px;
    }
    
    .user-card mat-card-actions button {
      background: linear-gradient(45deg, #667eea, #764ba2) !important;
      border: none !important;
      color: white !important;
      font-weight: 500 !important;
      padding: 0.5rem 1.5rem !important;
      border-radius: 25px !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      position: relative;
      overflow: hidden;
    }
    
    .user-card mat-card-actions button::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.5s;
    }
    
    .user-card mat-card-actions button:hover::before {
      left: 100%;
    }
    
    .user-card mat-card-actions button:hover {
      transform: translateY(-2px) scale(1.05) !important;
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4) !important;
    }
    
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1.5rem;
      margin-top: 3rem;
      animation: fadeIn 1.2s ease-out 0.6s both;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .pagination button {
      padding: 0.8rem 2rem !important;
      border-radius: 25px !important;
      font-weight: 500 !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      position: relative;
      overflow: hidden;
    }
    
    .pagination button:not(:disabled) {
      background: linear-gradient(45deg, #667eea, #764ba2) !important;
      color: white !important;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3) !important;
    }
    
    .pagination button:not(:disabled)::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.5s;
    }
    
    .pagination button:not(:disabled):hover::before {
      left: 100%;
    }
    
    .pagination button:not(:disabled):hover {
      transform: translateY(-2px) scale(1.05) !important;
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5) !important;
    }
    
    .pagination button:disabled {
      background: rgba(0, 0, 0, 0.12) !important;
      color: rgba(0, 0, 0, 0.26) !important;
    }
    
    .page-info {
      padding: 0 1.5rem;
      font-weight: 600;
      font-size: 1.1rem;
      background: linear-gradient(45deg, #bed4ee, #c8c0f0, #d5c6f5);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    @media (max-width: 768px) {
      .users-container {
        padding: 1rem;
        margin: 0.5rem;
      }
      
      .users-header {
        flex-direction: column;
        align-items: stretch;
        text-align: center;
      }
      
      .users-header h1 {
        font-size: 1.3rem;
      }
      
      .users-header h1::after {
        left: 50%;
        transform: translateX(-50%);
        width: 30%;
      }
      
      .users-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }
      
      .user-card {
        margin: 0;
      }
      
      .user-card mat-card-title {
        font-size: 1.2rem !important;
      }
      
      .info-item {
        font-size: 0.9rem;
      }
      
      .pagination {
        flex-wrap: wrap;
        gap: 1rem;
      }
      
      .pagination button {
        padding: 0.6rem 1.5rem !important;
      }
    }
    
    /* Dark theme enhancements */
    .dark-theme .user-card {
      background: linear-gradient(135deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.2));
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .dark-theme .user-card:hover {
      background: linear-gradient(135deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.3));
      border: 1px solid rgba(102, 126, 234, 0.3);
    }
    
    .dark-theme .info-item,
    :host-context(.dark-theme) .info-item,
    [data-theme="dark"] .info-item {
      color: rgba(255, 255, 255, 0.9) !important;
    }
    
    .dark-theme .info-item:hover,
    :host-context(.dark-theme) .info-item:hover,
    [data-theme="dark"] .info-item:hover {
      background: rgba(102, 126, 234, 0.2);
      color: rgba(255, 255, 255, 1) !important;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersComponent implements OnInit, OnDestroy {
  // 🎯 Async pipe only - NO manual subscriptions!
  filteredUsers$: Observable<User[]>;
  loading$: Observable<boolean>;
  filters$: Observable<UserFilters>;

  constructor(
    private usersService: UsersService,
    private loadingService: LoadingService
  ) {
    this.filteredUsers$ = this.usersService.filteredUsers$;
    this.loading$ = this.loadingService.loading$;
    this.filters$ = this.usersService.filters$;
  }

  ngOnInit(): void {
    // Nessun subscribe manuale necessario!
  }

  ngOnDestroy(): void {
    // 🎯 Reset filtri quando si lascia la pagina
    this.usersService.resetFilters();
  }

  // 🎯 TrackBy function per performance
  trackByUserId(index: number, user: User): number {
    return user.id;
  }

  onSearchChange(searchTerm: string): void {
    this.usersService.search(searchTerm);
  }

  nextPage(): void {
    this.usersService.nextPage();
  }

  previousPage(): void {
    this.usersService.previousPage();
  }
}