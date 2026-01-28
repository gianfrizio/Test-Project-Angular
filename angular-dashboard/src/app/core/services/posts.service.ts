import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, switchMap, tap, catchError, shareReplay } from 'rxjs/operators';

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
  userName?: string; // For joined data
}

export interface PostFilters {
  search: string;
  userId?: number;
  page: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})
export class PostsService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com';
  
  private filtersSubject = new BehaviorSubject<PostFilters>({
    search: '',
    userId: undefined,
    page: 1,
    limit: 12
  });
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private postsSubject = new BehaviorSubject<Post[]>([]);
  
  // Public observables
  filters$ = this.filtersSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  posts$ = this.postsSubject.asObservable();

  // 🚀 Filtered posts with user names
  filteredPosts$ = combineLatest([
    this.posts$,
    this.filters$
  ]).pipe(
    map(([posts, filters]) => {
      let filtered = posts;
      
      // Search filter
      if (filters.search) {
        const search = filters.search.toLowerCase();
        filtered = posts.filter(post => 
          post.title.toLowerCase().includes(search) ||
          post.body.toLowerCase().includes(search) ||
          post.userName?.toLowerCase().includes(search)
        );
      }
      
      // User filter
      if (filters.userId) {
        filtered = filtered.filter(post => post.userId === filters.userId);
      }
      
      // Pagination
      const startIndex = (filters.page - 1) * filters.limit;
      return filtered.slice(startIndex, startIndex + filters.limit);
    }),
    shareReplay(1)
  );

  constructor(private http: HttpClient) {
    this.loadPosts();
  }

  private loadPosts(): void {
    this.loadingSubject.next(true);
    
    // 🎯 Load posts with user names (JOIN simulation)
    combineLatest([
      this.http.get<Post[]>(`${this.apiUrl}/posts`),
      this.http.get<any[]>(`${this.apiUrl}/users`)
    ]).pipe(
      map(([posts, users]) => {
        // Join posts with user names
        return posts.map(post => ({
          ...post,
          userName: users.find(user => user.id === post.userId)?.name || 'Unknown'
        }));
      }),
      tap(posts => {
        this.postsSubject.next(posts);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        throw error;
      })
    ).subscribe();
  }

  getPostById(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/posts/${id}`);
  }

  updateFilters(filters: Partial<PostFilters>): void {
    const currentFilters = this.filtersSubject.value;
    this.filtersSubject.next({ ...currentFilters, ...filters });
  }

  search(term: string): void {
    this.updateFilters({ search: term, page: 1 });
  }

  filterByUser(userId: number | undefined): void {
    this.updateFilters({ userId, page: 1 });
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
      userId: undefined,
      page: 1,
      limit: 12
    });
  }
}