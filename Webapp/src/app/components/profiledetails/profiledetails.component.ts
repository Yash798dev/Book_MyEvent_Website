import { Component,PLATFORM_ID } from '@angular/core';
import { AuthService } from '../../services/authservice';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OnInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Inject } from '@angular/core';
import {
  EventService,
  ProfileResponse,
  Booking,
  EventRequest
} from '../../services/eventapproval&add';
import { Router } from '@angular/router';



@Component({
  selector: 'app-profiledetails',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './profiledetails.component.html',
  styleUrl: './profiledetails.component.scss'
})
export class ProfiledetailsComponent implements OnInit {
  userData: { name: string; email: string } | null = null;
  bookedTickets: Booking[] = [];
  eventRequests: EventRequest[] = [];

  constructor(
    private profileService: EventService,
    private authService:AuthService,
    private router:Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    // Only fetch profile data in the browser
    if (isPlatformBrowser(this.platformId)) {
      this.loadProfileData();
    }
  }

  private loadProfileData(): void {
    this.profileService.getUserProfile().subscribe({
      next: (res: ProfileResponse | null) => {
        if (!res) {
          console.warn('No profile data available');
          return;
        }
        // Map top‐level fields
        this.userData = { name: res.name, email: res.email };
        this.bookedTickets = res.bookings;
        this.eventRequests = res.eventRequests;
      },
      error: (err) => {
        console.error('Error loading profile:', err);
      }
    });
  }


  logout(): void {
    this.authService.logOut();
    this.router.navigate(['/login']);
  }

  profile():void{
    this.router.navigate(['/profile'])
  }

  home():void{
    this.router.navigate(['/home'])
  }

  goToUpdatePassword():void{
    this.router.navigate(['/forgotpassword'])
  }

}
