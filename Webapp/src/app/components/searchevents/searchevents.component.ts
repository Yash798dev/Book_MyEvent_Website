import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/authservice';
@Component({
  selector: 'app-searchevents',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchevents.component.html',
  styleUrl: './searchevents.component.scss'
})
export class SearcheventsComponent {
  pageLoaded: boolean = false;
  keepSearch: boolean = false;

  searchQuery: string = '';
  selectedDate: string = '';
  selectedPrice: number = 3000;
  events: any[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  private backendUrl = 'http://localhost:3000';
  private baseUrl = `${this.backendUrl}/eventdetails/events`;

  constructor(
    private router: Router,
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
    private authservice:AuthService
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.keepSearch = history.state?.keepSearch || false;
    }

    setTimeout(() => {
      this.pageLoaded = true;
    }, 100);

    this.fetchEvents();
  }

  get formattedDate(): string {
    if (!this.selectedDate) return '';
    const date = new Date(this.selectedDate);
    return date.toISOString().split('T')[0];
  }

  onDateSelect(event: string) {
    this.selectedDate = event;
    this.fetchEvents();
  }

  fetchEvents() {
    this.isLoading = true;
    this.errorMessage = '';

    let params = new HttpParams().set('search', this.searchQuery || '');

    if (this.selectedDate) {
      const formattedDate = new Date(this.selectedDate).toISOString().split('T')[0];
      params = params.set('date', formattedDate);
    }

  if (this.selectedPrice !== null && this.selectedPrice !== undefined && !isNaN(this.selectedPrice)) {
    params = params.set('priceRange', this.selectedPrice.toString());
  }

    console.log('Fetching events with params:', params.toString());

    this.http.get<any[]>(this.baseUrl, { params }).subscribe(
      (data) => {
        this.events = data.map(event => ({
          ...event,
          image: event.image.startsWith('http') ? event.image : `${this.backendUrl}${event.image}`
        }));
        this.isLoading = false;
      },
      (error) => {
        console.error('Error fetching events:', error);
        this.errorMessage = 'Failed to load events. Please try again later.';
        this.isLoading = false;
      }
    );
  }

  onSearchInput() {
    this.fetchEvents();
  }

  onDateChange() {
    this.fetchEvents();
  }

  onPriceChange() {
    this.selectedDate = '';
    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    if (dateInput) {
      dateInput.value = '';
    }
    this.fetchEvents();
  }

  bookEvent(eventId: string) {
    console.log('Booking Event:', eventId);
    this.router.navigate(['/eventdetails', eventId]);
  }

  logout(): void {
    this.authservice.logOut();
    this.router.navigate(['/login']);
  }
  profile():void{
    this.router.navigate(['/profiledetails'])
  }



  home():void{
    this.router.navigate(['/home'])
  }

  viewTrending() {
    // Scroll to trending events section
    const trendingSection = document.querySelector('.trending-events');
    if (trendingSection) {
      trendingSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  viewCreateEvent() {
    // Scroll to trending events section
    const eventSection = document.querySelector('.cta');
    if (eventSection) {
      eventSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
