import { Component } from '@angular/core';
import { EventService } from '../../services/eventapproval&add';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/authservice';
@Component({
  selector: 'app-eventdetails',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './eventdetails.component.html',
  styleUrl: './eventdetails.component.scss'
})
export class EventdetailsComponent {


  eventId!: string;
  event: any;
  seatArray: { booked: boolean; selected: boolean }[] = [];
  selectedSeats: number[] = [];
  seatPrice: number = 500;
  backendUrl: string = 'http://localhost:3000';

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private router: Router,
    private authService:AuthService
  ) {}

  ngOnInit(): void {
    this.eventId = this.route.snapshot.paramMap.get('id')!;
    this.loadEventDetails();
  }

  loadEventDetails() {
    this.eventService.getEventDetails(this.eventId).subscribe(
      (data) => {
        this.event = data;

        if (this.event.image && !this.event.image.startsWith('http')) {
          this.event.image = `${this.backendUrl}${this.event.image}`;
        }

        this.generateSeatArray();
      },
      (error) => {
        console.error('Error fetching event details:', error);
      }
    );
  }

  generateSeatArray() {
    if (!this.event || !this.event.totalSeats) return;

    const totalSeats = this.event.totalSeats ;

    const bookedSeats = Array.isArray(this.event.bookedSeats) ? this.event.bookedSeats : [];

    this.seatArray = Array.from({ length: totalSeats }, (_, index) => ({
      booked: bookedSeats.includes(index + 1),
      selected: false,
    }));
  }

  toggleSeatSelection(index: number) {
    if (this.seatArray[index].booked) return;

    this.seatArray[index].selected = !this.seatArray[index].selected;

    if (this.seatArray[index].selected) {
      this.selectedSeats.push(index + 1);
    } else {
      this.selectedSeats = this.selectedSeats.filter((seat) => seat !== index + 1);
    }
  }

  confirmBooking() {
    if (this.selectedSeats.length === 0) {
      alert('Please select at least one seat.');
      return;
    }
    sessionStorage.setItem('selectedSeats', JSON.stringify(this.selectedSeats));

    this.router.navigate(['/paymentselection', this.eventId]);
  }

  logout(): void {
    this.authService.logOut();
    this.router.navigate(['/login']);
  }

  profile():void{
    this.router.navigate(['/profiledetails'])
  }

  home():void{
    this.router.navigate(['/home'])
  }

  viewTrending() {
    const trendingSection = document.querySelector('.trending-events');
    if (trendingSection) {
      trendingSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  viewCreateEvent() {
    const eventSection = document.querySelector('.cta');
    if (eventSection) {
      eventSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  }
