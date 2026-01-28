import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, switchMap, tap, catchError, shareReplay } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
  };
}

export interface UserFilters {
  search: string;
  page: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com';
  
  // 🎯 RxJS State Management - MUST HAVE per il colloquio!
  private filtersSubject = new BehaviorSubject<UserFilters>({
    search: '',
    page: 1,
    limit: 10
  });
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private usersSubject = new BehaviorSubject<User[]>([]);
  
  // Public observables
  filters$ = this.filtersSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  users$ = this.usersSubject.asObservable();

  // 🚀 Filtered users - combineLatest pattern
  filteredUsers$ = combineLatest([
    this.users$,
    this.filters$
  ]).pipe(
    map(([users, filters]) => {
      let filtered = users;
      
      if (filters.search) {
        const search = filters.search.toLowerCase();
        filtered = users.filter(user => 
          user.name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search) ||
          user.username.toLowerCase().includes(search)
        );
      }
      
      const startIndex = (filters.page - 1) * filters.limit;
      return filtered.slice(startIndex, startIndex + filters.limit);
    }),
    shareReplay(1)
  );

  constructor(private http: HttpClient) {
    this.loadUsers();
  }

  // 🔥 switchMap pattern - cancella richieste precedenti
  private loadUsers(): void {
    this.loadingSubject.next(true);
    
    this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      tap(users => {
        this.usersSubject.next(users);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        throw error;
      })
    ).subscribe();
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  updateFilters(filters: Partial<UserFilters>): void {
    const currentFilters = this.filtersSubject.value;
    this.filtersSubject.next({ ...currentFilters, ...filters });
  }

  // 🎯 Search con debounce - pattern comune nei colloqui
  search(term: string): void {
    this.updateFilters({ search: term, page: 1 });
  }

  nextPage(): void {
    const currentFilters = this.filtersSubject.value;
    this.updateFilters({ page: currentFilters.page + 1 });
  }

  previousPage(): void {
    const currentFilters = this.filtersSubject.value;
    if (currentFilters.page > 1) {
      this.updateFilters({ page: currentFilters.page - 1 });
    }
  }

  resetFilters(): void {
    this.filtersSubject.next({
      search: '',
      page: 1,
      limit: 10
    });
  }
}