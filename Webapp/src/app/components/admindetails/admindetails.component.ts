import { Component ,PLATFORM_ID} from '@angular/core';
import { EventService } from '../../services/eventapproval&add';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Inject } from '@angular/core';
import { AuthService } from '../../services/authservice';
@Component({
  selector: 'app-admindetails',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './admindetails.component.html',
  styleUrl: './admindetails.component.scss'
})
export class AdmindetailsComponent {
  eventApprovals: any[] = [];
  activeTab: string = 'users';

  constructor(private eventService: EventService, private router: Router,private http: HttpClient,@Inject(PLATFORM_ID) private platformId: Object,private userService: AuthService) {}
  navigateTo(tab: string) {
    this.activeTab = tab;
    if (tab === 'users') {
      this.fetchUsers();
    } else if (tab === 'events') {
      this.fetchEventApprovals();
    }
  }
  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchEventApprovals(): void {
    this.eventService.getEventApprovals().subscribe((data) => {
      this.eventApprovals = data;
    });
  }

  updateStatus(id: string, status: string): void {
    this.eventService.updateEventStatus(id, status).subscribe(() => {
      this.fetchEventApprovals();
    });
  }




  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }





  users: any[] = [];
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  totalCount = 0;
  searchQuery = '';
  isAdmin!: boolean ;
  isSuspendedFilter!: boolean ;



  fetchUsers(): void {
    this.userService.getUsers(this.currentPage, this.pageSize, this.searchQuery, this.isAdmin, this.isSuspendedFilter).subscribe({
      next: (res) => {
        this.users = res.data;
        this.totalPages = res.totalPages;
        this.totalCount = res.totalCount;
      },
      error: (err) => {
        console.error('Error fetching users:', err);
      }
    });
  }

  searchUsers(): void {
    this.currentPage = 1;
    this.fetchUsers();
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.fetchUsers();
    }
  }



  suspendUser(userId: string) {
    this.http.put(`http://localhost:3000/auth/users/${userId}/suspend`, {}).subscribe(() => {
      this.fetchUsers();
    });
  }

}
