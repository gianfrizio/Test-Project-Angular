import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { UsersService, User } from '../services/users.service';
import { NotificationService } from '../services/notification.service';

@Injectable({
  providedIn: 'root'
})
export class UserResolver implements Resolve<User> {

  constructor(
    private usersService: UsersService,
    private notificationService: NotificationService
  ) {}

  resolve(route: ActivatedRouteSnapshot): Observable<User> {
    const userId = +route.paramMap.get('id')!;
    
    return this.usersService.getUserById(userId).pipe(
      tap(user => {
        this.notificationService.info(`Loaded details for ${user.name}`);
      })
    );
  }
}