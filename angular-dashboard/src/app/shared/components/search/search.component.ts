import { Component, Output, EventEmitter, Input, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-search',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <mat-form-field appearance="fill" class="search-field">
      <mat-label>Search</mat-label>
      <input 
        matInput 
        [formControl]="searchControl"
        [placeholder]="placeholder"
        autocomplete="off">
      <mat-icon matSuffix>search</mat-icon>
    </mat-form-field>
  `,
  styles: [`
    .search-field {
      width: 100%;
      max-width: 400px;
    }
    
    /* Nascondi il background di default di fill */
    .search-field ::ng-deep .mat-mdc-form-field-fill {
      background-color: transparent !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: transparent !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none !important;
    }
    
    /* Stile personalizzato del campo */
    .search-field ::ng-deep .mat-mdc-text-field-wrapper {
      background: rgba(255, 255, 255, 0.1) !important;
      backdrop-filter: blur(10px) !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
      border-radius: 25px !important;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1) !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      outline: none !important;
      padding: 0 20px !important;
    }
    
    .search-field ::ng-deep .mat-mdc-text-field-wrapper:hover {
      background: rgba(255, 255, 255, 0.15) !important;
      border-color: rgba(103, 126, 234, 0.4) !important;
      box-shadow: 0 6px 20px rgba(103, 126, 234, 0.15) !important;
      transform: translateY(-1px) !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-mdc-text-field-wrapper {
      background: rgba(255, 255, 255, 0.2) !important;
      border-color: rgba(103, 126, 234, 0.6) !important;
      box-shadow: 0 8px 25px rgba(103, 126, 234, 0.2) !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field-label {
      color: rgba(255, 255, 255, 0.7) !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-mdc-form-field-label {
      color: rgba(103, 126, 234, 0.9) !important;
    }
    
    .search-field ::ng-deep .mat-mdc-input-element {
      color: inherit !important;
      outline: none !important;
      border: none !important;
      background: transparent !important;
    }
    
    .search-field ::ng-deep .mat-mdc-input-element:focus {
      outline: none !important;
      border: none !important;
    }
    
    .search-field ::ng-deep .mat-icon {
      color: rgba(255, 255, 255, 0.7) !important;
      transition: color 0.3s ease !important;
    }
    
    .search-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-icon {
      color: rgba(103, 126, 234, 0.9) !important;
    }
    
    /* Rimuovi qualsiasi underline o border-bottom */
    .search-field ::ng-deep .mat-mdc-form-field-bottom-align::before,
    .search-field ::ng-deep .mdc-line-ripple::before,
    .search-field ::ng-deep .mdc-line-ripple::after {
      display: none !important;
      border: none !important;
    }
    
    /* Dark theme adjustments */
    :host-context(.dark-theme) .search-field ::ng-deep .mat-mdc-text-field-wrapper {
      background: rgba(0, 0, 0, 0.3) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }
    
    :host-context(.dark-theme) .search-field ::ng-deep .mat-mdc-text-field-wrapper:hover {
      background: rgba(0, 0, 0, 0.4) !important;
      border-color: rgba(103, 126, 234, 0.5) !important;
    }
    
    /* Light theme adjustments */
    :host-context(.light-theme) .search-field ::ng-deep .mat-mdc-text-field-wrapper {
      background: rgba(255, 255, 255, 0.9) !important;
      border: 1px solid rgba(0, 0, 0, 0.1) !important;
    }
    
    :host-context(.light-theme) .search-field ::ng-deep .mat-mdc-text-field-wrapper:hover {
      background: rgba(255, 255, 255, 1) !important;
      border-color: rgba(103, 126, 234, 0.3) !important;
    }
    
    :host-context(.light-theme) .search-field ::ng-deep .mat-mdc-form-field-label {
      color: rgba(0, 0, 0, 0.6) !important;
    }
    
    :host-context(.light-theme) .search-field ::ng-deep .mat-icon {
      color: rgba(0, 0, 0, 0.6) !important;
    }
    
    :host-context(.light-theme) .search-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-mdc-form-field-label,
    :host-context(.light-theme) .search-field ::ng-deep .mat-mdc-form-field.mat-focused .mat-icon {
      color: rgba(103, 126, 234, 0.9) !important;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent implements OnInit {
  @Output() searchChange = new EventEmitter<string>();
  @Input() placeholder: string = 'Search...';

  searchControl = new FormControl('');

  ngOnInit(): void {
    // 🎯 Debounce search - pattern essenziale!
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(value => {
      this.searchChange.emit(value || '');
    });
  }
}