import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UsersService, User } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let httpMock: HttpTestingController;

  const mockUsers: User[] = [
    {
      id: 1,
      name: 'John Doe',
      username: 'johndoe',
      email: 'john@test.com',
      phone: '123-456-7890',
      website: 'john.com',
      company: {
        name: 'Test Company',
        catchPhrase: 'Test catchphrase',
        bs: 'test business'
      },
      address: {
        street: 'Test Street',
        suite: 'Suite 1',
        city: 'Test City',
        zipcode: '12345'
      }
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsersService]
    });

    service = TestBed.inject(UsersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch users on initialization', () => {
    // The service automatically calls loadUsers() in constructor
    const req = httpMock.expectOne('https://jsonplaceholder.typicode.com/users');
    expect(req.request.method).toBe('GET');
    
    req.flush(mockUsers);
    
    service.users$.subscribe(users => {
      expect(users).toEqual(mockUsers);
    });
  });

  it('should get user by id', () => {
    const userId = 1;
    
    service.getUserById(userId).subscribe(user => {
      expect(user).toEqual(mockUsers[0]);
    });

    const req = httpMock.expectOne(`https://jsonplaceholder.typicode.com/users/${userId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers[0]);
  });

  it('should update search filters', () => {
    service.updateFilters({ search: 'john' });
    
    service.filters$.subscribe(filters => {
      expect(filters.search).toBe('john');
    });
  });

  it('should filter users based on search term', () => {
    // First, need to set initial users
    const req = httpMock.expectOne('https://jsonplaceholder.typicode.com/users');
    req.flush(mockUsers);
    
    // Update search filter
    service.search('john');
    
    service.filteredUsers$.subscribe(filteredUsers => {
      expect(filteredUsers.length).toBe(1);
      expect(filteredUsers[0].name.toLowerCase()).toContain('john');
    });
  });
});