import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { EventService } from '../../services/eventapproval&add';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../services/authservice';
@Component({
  selector: 'app-paymentoptions',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './paymentoptions.component.html',
  styleUrl: './paymentoptions.component.scss'
})
export class PaymentoptionsComponent {
  eventId!: string;
  selectedSeats: number[] = [];
  selectedPayment: string = '';
  qrCode: string | null = null;
  isBrowser: boolean;
  cardElement: any;


  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private router: Router,
    private authservice:AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.eventId = this.route.snapshot.paramMap.get('id')!;

    if (this.isBrowser) {
      this.selectedSeats = JSON.parse(sessionStorage.getItem('selectedSeats') || '[]');
    }



  }

  confirmBooking() {
    if (!this.selectedPayment) {
      alert('Please select a payment method.');
      return;
    }

    this.eventService.bookSeats(this.eventId, this.selectedSeats, this.selectedPayment).subscribe(
      (response: any) => {
        alert('Booking confirmed! Check your email for details.');
        this.router.navigate(['/home'])
      },
      (error) => {
        console.error('Booking error:', error);
      }
    );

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










}



