import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-error-message',
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="error-container" *ngIf="message">
      <mat-icon color="warn">error_outline</mat-icon>
      <p class="error-text">{{ message }}</p>
    </div>
  `,
  styles: [`
    .error-container {
      display: flex;
      align-items: center;
      padding: 1rem;
      background-color: #ffebee;
      border-radius: 4px;
      margin: 1rem 0;
    }
    .error-text {
      margin-left: 0.5rem;
      color: #c62828;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorMessageComponent {
  @Input() message: string = '';
}