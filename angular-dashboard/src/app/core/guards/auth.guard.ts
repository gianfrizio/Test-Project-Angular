import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivate, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  canActivate(): Observable<boolean> {
    // 🎯 Simulate auth check with delay (for demo)
    const isAuthenticated = this.checkAuthStatus();
    
    return of(isAuthenticated).pipe(
      delay(500), // Simulate API call
      tap(authenticated => {
        if (!authenticated && isPlatformBrowser(this.platformId)) {
          this.notificationService.warning('Please log in to access this page');
          this.router.navigate(['/login']);
        }
      })
    );
  }

  private checkAuthStatus(): boolean {
    // 🎯 For demo - always return true
    // In real app: check token, session, etc.
    if (isPlatformBrowser(this.platformId)) {
      const hasValidSession = localStorage.getItem('demo-user') !== null;
      return hasValidSession || true; // Always true for demo
    }
    
    // Always allow for SSR
    return true;
  }
}