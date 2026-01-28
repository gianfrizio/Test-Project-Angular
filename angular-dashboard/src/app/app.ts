import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

// Material imports
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { LoadingService } from './core/services/loading.service';
import { NotificationsComponent } from './shared/components/notifications/notifications.component';
import { ThemeToggleComponent } from './shared/components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    NotificationsComponent,
    ThemeToggleComponent
  ],
  template: `
    <div class="app-container">
      <!-- 🎯 Global header -->
      <mat-toolbar color="primary" class="app-toolbar">
        <span routerLink="/" class="app-title">
          <mat-icon>dashboard</mat-icon>
          Angular Dashboard
        </span>
        <nav class="navigation">
          <a mat-button routerLink="/users" routerLinkActive="active">Users</a>
          <a mat-button routerLink="/posts" routerLinkActive="active">Posts</a>
          <app-theme-toggle></app-theme-toggle>
        </nav>
      </mat-toolbar>

      <!-- 🎯 Global loading bar -->
      <mat-progress-bar 
        mode="indeterminate" 
        *ngIf="loading$ | async"
        class="global-loading">
      </mat-progress-bar>

      <!-- 🎯 Main content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <!-- 🎯 Global notifications -->
      <app-notifications></app-notifications>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      position: relative;
    }
    
    .app-container::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/></svg>');
      background-size: 50px 50px;
      animation: float 20s ease-in-out infinite;
      pointer-events: none;
      z-index: -1;
    }
    
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(180deg); }
    }
    
    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 2rem;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    .app-title {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
      font-size: 1.4rem;
      font-weight: 600;
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      transition: all 0.3s ease;
    }
    
    .app-title:hover {
      transform: scale(1.05);
      filter: drop-shadow(0 2px 8px rgba(102, 126, 234, 0.3));
    }
    
    .app-title mat-icon {
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-size: 1.8rem;
      width: 1.8rem;
      height: 1.8rem;
      animation: pulse 2s ease-in-out infinite;
    }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }
    
    .navigation {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .navigation a {
      position: relative;
      padding: 0.5rem 1.5rem;
      border-radius: 25px;
      font-weight: 500;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }
    
    .navigation a::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.5s;
    }
    
    .navigation a:hover::before {
      left: 100%;
    }
    
    .navigation a:hover {
      background: rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .navigation a.active {
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
      color: #667eea;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
    
    .global-loading {
      position: fixed;
      top: 64px;
      left: 0;
      right: 0;
      z-index: 99;
      height: 4px;
      background: linear-gradient(90deg, #667eea, #764ba2);
      border-radius: 0 0 10px 10px;
    }
    
    .main-content {
      flex: 1;
      position: relative;
      z-index: 1;
      backdrop-filter: blur(1px);
    }

    @media (max-width: 768px) {
      .app-toolbar {
        padding: 0 1rem;
      }
      
      .app-title {
        font-size: 1.2rem;
      }
      
      .app-title mat-icon {
        font-size: 1.5rem;
        width: 1.5rem;
        height: 1.5rem;
      }
      
      .navigation {
        gap: 0.5rem;
      }
      
      .navigation a {
        padding: 0.4rem 1rem;
        font-size: 0.9rem;
      }
    }

    @media (max-width: 600px) {
      .app-toolbar {
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
      }
      
      .navigation {
        width: 100%;
        justify-content: center;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  loading$: Observable<boolean>;

  constructor(private loadingService: LoadingService) {
    this.loading$ = this.loadingService.loading$;
  }
}
