import { Component, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Observable, switchMap } from 'rxjs';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

// Shared components
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

import { PostsService, Post } from '../../../core/services/posts.service';

@Component({
  selector: 'app-post-detail',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    LoadingComponent
  ],
  template: `
    <div class="post-detail-container" *ngIf="post$ | async as post">
      <div class="header">
        <button 
          mat-icon-button 
          (click)="goBack()"
          class="back-button">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Post Details</h1>
      </div>

      <mat-card class="post-detail-card">
        <mat-card-header>
          <mat-card-title class="post-title">{{ post.title }}</mat-card-title>
          <mat-card-subtitle>
            <mat-chip class="user-chip">
              <mat-icon>person</mat-icon>
              User ID: {{ post.userId }}
            </mat-chip>
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content class="post-content">
          <div class="post-body">
            <p>{{ post.body }}</p>
          </div>

          <div class="post-meta">
            <div class="meta-item">
              <mat-icon>numbers</mat-icon>
              <span>Post ID: {{ post.id }}</span>
            </div>
            <div class="meta-item">
              <mat-icon>person_outline</mat-icon>
              <span>Author ID: {{ post.userId }}</span>
            </div>
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            Back to Posts
          </button>
          <button mat-stroked-button (click)="viewAuthor()">
            <mat-icon>person</mat-icon>
            View Author
          </button>
        </mat-card-actions>
      </mat-card>
    </div>

    <app-loading *ngIf="!(post$ | async)"></app-loading>
  `,
  styles: [`
    .post-detail-container {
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
    
    .post-detail-card {
      width: 100%;
    }
    
    .post-title {
      font-size: 1.5rem;
      line-height: 1.3;
      margin-bottom: 1rem;
    }
    
    .user-chip {
      background-color: rgba(0,0,0,0.06);
    }
    
    .user-chip mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }
    
    .post-content {
      margin-top: 1rem;
    }
    
    .post-body {
      margin-bottom: 2rem;
    }
    
    .post-body p {
      font-size: 1.1rem;
      line-height: 1.6;
      color: rgba(0,0,0,0.8);
      margin: 0;
    }
    
    .post-meta {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
      background-color: rgba(0,0,0,0.02);
      border-radius: 4px;
      border: 1px solid rgba(0,0,0,0.1);
    }
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: rgba(0,0,0,0.6);
    }
    
    .meta-item mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
      color: rgba(0,0,0,0.5);
    }

    @media (max-width: 600px) {
      .post-detail-container {
        padding: 1rem;
      }
      
      .post-title {
        font-size: 1.3rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PostDetailComponent implements OnInit {
  post$: Observable<Post>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postsService: PostsService
  ) {
    this.post$ = this.route.params.pipe(
      switchMap(params => this.postsService.getPostById(+params['id']))
    );
  }

  ngOnInit(): void {}

  goBack(): void {
    this.router.navigate(['/posts']);
  }

  viewAuthor(): void {
    this.post$.subscribe(post => {
      this.router.navigate(['/users', post.userId]);
    });
  }
}