import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

// Shared components
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { SearchComponent } from '../../shared/components/search/search.component';

import { PostsService, Post, PostFilters } from '../../core/services/posts.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-posts',
  imports: [
    CommonModule, 
    RouterModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule,
    MatChipsModule,
    LoadingComponent,
    SearchComponent
  ],
  template: `
    <div class="posts-container">
      <div class="posts-header">
        <h1>Posts Dashboard</h1>
        <app-search 
          (searchChange)="onSearchChange($event)"
          placeholder="Search posts...">
        </app-search>
      </div>

      <!-- 🎯 Loading state -->
      <app-loading *ngIf="loading$ | async"></app-loading>

      <!-- 🎯 Posts grid -->
      <div class="posts-grid" *ngIf="!(loading$ | async)">
        <mat-card 
          *ngFor="let post of filteredPosts$ | async; trackBy: trackByPostId" 
          class="post-card"
          [routerLink]="['/posts', post.id]">
          
          <mat-card-header>
            <mat-card-title class="post-title">{{ post.title }}</mat-card-title>
            <mat-card-subtitle>
              <mat-chip class="user-chip" (click)="filterByUser(post.userId, $event)">
                <mat-icon>person</mat-icon>
                {{ post.userName }}
              </mat-chip>
            </mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <p class="post-body">{{ post.body }}</p>
          </mat-card-content>

          <mat-card-actions>
            <button mat-button color="primary">
              <mat-icon>visibility</mat-icon>
              Read More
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
          <mat-icon>chevron_left</mat-icon>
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
          <mat-icon>chevron_right</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .posts-container {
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
      overflow: hidden;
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
    
    .posts-header {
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
    
    .posts-header h1 {
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(45deg, #bed4ee, #c8c0f0, #d5c6f5);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
      position: relative;
    }
    
    .posts-header h1::after {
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
    
    .posts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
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
    
    .post-card {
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
    
    .post-card:nth-child(odd) { animation-delay: 0.1s; }
    .post-card:nth-child(even) { animation-delay: 0.2s; }
    .post-card:nth-child(3n) { animation-delay: 0.3s; }
    
    .post-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.6s;
    }
    
    .post-card:hover::before {
      left: 100%;
    }
    
    .post-card:hover {
      transform: translateY(-10px) scale(1.02) rotateY(2deg);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
      border: 1px solid rgba(102, 126, 234, 0.4);
    }
    
    .post-card mat-card-header {
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
      padding: 1.5rem;
      margin: -16px -16px 16px -16px;
      position: relative;
      flex-shrink: 0;
    }
    
    .post-card mat-card-header::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, #667eea, #764ba2);
    }
    
    .post-title {
      font-size: 1.3rem !important;
      line-height: 1.3 !important;
      margin-bottom: 0.5rem !important;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-weight: 600 !important;
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      transition: all 0.3s ease;
    }
    
    .post-card:hover .post-title {
      transform: scale(1.02);
    }
    
    .user-chip {
      cursor: pointer !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)) !important;
      color: #667eea !important;
      font-weight: 500 !important;
      border: 1px solid rgba(102, 126, 234, 0.3) !important;
      backdrop-filter: blur(10px);
      position: relative;
      overflow: hidden;
    }
    
    .user-chip::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
      transition: left 0.4s;
    }
    
    .user-chip:hover::before {
      left: 100%;
    }
    
    .user-chip:hover {
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3)) !important;
      transform: translateY(-2px) scale(1.05) !important;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4) !important;
      border: 1px solid rgba(102, 126, 234, 0.5) !important;
    }
    
    .user-chip mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
      margin-right: 0.3rem;
      background: linear-gradient(45deg, #667eea, #764ba2);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    
    .post-card mat-card-content {
      padding: 1rem 1.5rem !important;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      min-height: 0;
    }

    .post-body {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      color: rgba(0,0,0,0.8);
      line-height: 1.5;
      margin: 0;
      font-size: 0.9rem;
      transition: color 0.3s ease;
      flex-shrink: 1;
    }
    
    .post-card mat-card-actions {
      padding: 0.5rem 1.5rem 1.5rem 1.5rem !important;
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05));
      margin: 0 -16px -16px -16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      flex-shrink: 0;
      min-height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .post-card mat-card-actions button {
      background: linear-gradient(45deg, #667eea, #764ba2) !important;
      border: none !important;
      color: white !important;
      font-weight: 500 !important;
      padding: 0.5rem 1.5rem !important;
      border-radius: 25px !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .post-card mat-card-actions button::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.5s;
    }
    
    .post-card mat-card-actions button:hover::before {
      left: 100%;
    }
    
    .post-card mat-card-actions button:hover {
      transform: translateY(-2px) scale(1.05) !important;
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4) !important;
    }
    
    .post-card mat-card-actions button mat-icon {
      font-size: 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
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
      display: flex;
      align-items: center;
      gap: 0.5rem;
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
    
    .pagination button mat-icon {
      font-size: 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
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
      .posts-container {
        padding: 1rem;
        margin: 0.5rem;
      }
      
      .posts-header {
        flex-direction: column;
        align-items: stretch;
        text-align: center;
      }
      
      .posts-header h1 {
        font-size: 1.3rem;
      }
      
      .posts-header h1::after {
        left: 50%;
        transform: translateX(-50%);
        width: 30%;
      }
      
      .posts-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }
      
      .post-card {
        min-height: 200px;
      }
      
      .post-title {
        font-size: 1.1rem !important;
      }
      
      .post-body {
        font-size: 0.9rem;
        -webkit-line-clamp: 3;
      }
      
      .pagination {
        flex-wrap: wrap;
        gap: 1rem;
      }
      
      .pagination button {
        padding: 0.6rem 1.2rem !important;
        font-size: 0.9rem !important;
      }
    }
    
    @media (max-width: 480px) {
      .posts-grid {
        grid-template-columns: 1fr;
      }
      
      .post-card {
        min-height: 180px;
      }
      
      .post-title {
        font-size: 1rem !important;
      }
    }
    
    /* Dark theme enhancements */
    .dark-theme .post-card {
      background: linear-gradient(135deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.2));
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .dark-theme .post-card:hover {
      background: linear-gradient(135deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.3));
      border: 1px solid rgba(102, 126, 234, 0.3);
    }
    
    .dark-theme .post-body {
      color: rgba(255, 255, 255, 0.8);
    }
    
    .dark-theme .post-card:hover .post-body {
      color: rgba(255, 255, 255, 0.9);
    }
    
    .dark-theme .user-chip {
      background: linear-gradient(45deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3)) !important;
      color: #8bb4f0 !important;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PostsComponent implements OnInit, OnDestroy {
  filteredPosts$: Observable<Post[]>;
  loading$: Observable<boolean>;
  filters$: Observable<PostFilters>;

  constructor(
    private postsService: PostsService,
    private loadingService: LoadingService
  ) {
    this.filteredPosts$ = this.postsService.filteredPosts$;
    this.loading$ = this.loadingService.loading$;
    this.filters$ = this.postsService.filters$;
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    // 🎯 Reset filtri quando si lascia la pagina
    this.postsService.resetFilters();
  }

  trackByPostId(index: number, post: Post): number {
    return post.id;
  }

  onSearchChange(searchTerm: string): void {
    this.postsService.search(searchTerm);
  }

  filterByUser(userId: number, event: Event): void {
    event.stopPropagation(); // Prevent card navigation
    this.postsService.filterByUser(userId);
  }

  nextPage(): void {
    this.postsService.nextPage();
  }

  previousPage(): void {
    this.postsService.previousPage();
  }
}