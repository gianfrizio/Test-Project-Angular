import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

// Material imports
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { ThemeService, Theme } from '../../../core/services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <button 
      mat-icon-button 
      (click)="toggleTheme()"
      [attr.aria-label]="'Switch to ' + getOppositeTheme(currentTheme$ | async)"
      class="theme-toggle">
      <mat-icon>
        {{ (currentTheme$ | async) === 'light' ? 'dark_mode' : 'light_mode' }}
      </mat-icon>
    </button>
  `,
  styles: [`
    .theme-toggle {
      transition: transform 0.2s ease;
    }
    
    .theme-toggle:hover {
      transform: scale(1.1);
    }
    
    .theme-toggle mat-icon {
      transition: transform 0.3s ease;
    }
    
    .theme-toggle:active mat-icon {
      transform: rotate(180deg);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ThemeToggleComponent {
  currentTheme$: Observable<Theme>;

  constructor(private themeService: ThemeService) {
    this.currentTheme$ = this.themeService.theme$;
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getOppositeTheme(theme: Theme | null): string {
    return theme === 'light' ? 'dark' : 'light';
  }
}