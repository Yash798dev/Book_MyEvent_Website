import { Component,PLATFORM_ID } from '@angular/core';
import { AuthService } from '../../services/authservice';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OnInit } from '@angular/core';
import { EventService } from '../../services/eventapproval&add';
import { isPlatformBrowser } from '@angular/common';
import { Inject } from '@angular/core';
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  userData: any;
  bookedTickets: any[] = [];
  eventRequests: any[] = [];

  constructor(
    private profileService: EventService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProfileData();
    }
  }

  loadProfileData() {
    this.profileService.getUserProfile().subscribe({
      next: (res:any) => {
        console.log('Profile data:', res);
        this.userData = res.user;
        this.bookedTickets = res.bookedTickets;
        this.eventRequests = res.eventRequests;
      },
      error: (err) => {
        console.error('Error fetching profile:', err);
      }
    });
  }



}
