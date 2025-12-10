import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { EventService } from '../../services/eventapproval&add';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/authservice';
import { Router } from '@angular/router';
@Component({
  selector: 'app-addevent',
  standalone: true,
  imports:[CommonModule,FormsModule],
  templateUrl: './addevent.component.html',
  styleUrl: './addevent.component.scss',
})



export class AddeventComponent {
  email: string = '';
  eventTitle: string = '';
  description: string = '';
  ticketPrice: number | null = null;
  location: string = '';
  totalSeats: number | null = null;
  eventDate: string = '';
  category: string = '';
  image: File | null = null;
  isApproved: boolean = false;
  message: string = '';

  constructor(private eventService: EventService,private router:Router,private authservice:AuthService) {}

  checkApproval() {
    const trimmedEmail = this.email.trim();
    const trimmedEventTitle = this.eventTitle.trim();

    if (!trimmedEmail || !trimmedEventTitle) {
      this.message = '⚠️ Please enter both Email and Event Title.';
      return;
    }

    this.eventService.checkEventStatus(trimmedEmail, trimmedEventTitle).subscribe(
      (response) => {
        console.log('Approval Response:', response);

        if (response.status === 'Approved') {
          this.isApproved = true;
          this.message = '✅ Event Approved! You can now add event details.';
        } else {
          this.isApproved = false;
          this.message = '❌ Event not approved yet. Please wait for admin approval.';
        }
      },
      (error) => {
        console.error('Error checking approval status:', error);
        this.message = error.error?.message || '❌ Error checking approval status. Try again later.';
      }
    );
  }

  onFileSelected(event: any) {
    this.image = event.target.files[0];
  }

  addEvent() {
    if (!this.isApproved) {
      this.message = '❌ Event not approved yet!';
      return;
    }

    if (!this.email.trim() || !this.eventTitle.trim() || !this.description.trim() ||
        !this.ticketPrice || !this.location.trim() || !this.totalSeats ||
        !this.eventDate.trim() || !this.category.trim()) {
      this.message = '⚠️ Please fill all required fields.';
      return;
    }

    const eventData = new FormData();
    eventData.append('userEmail', this.email.trim());
    eventData.append('eventTitle', this.eventTitle.trim());
    eventData.append('description', this.description.trim());
    eventData.append('ticketPrice', this.ticketPrice.toString());
    eventData.append('location', this.location.trim());
    eventData.append('totalSeats', this.totalSeats.toString());
    eventData.append('eventDate', this.eventDate.trim());
    eventData.append('category', this.category.trim());
    if (this.image) eventData.append('image', this.image);

    this.eventService.addEventDetails(eventData).subscribe(
      (response) => {
        console.log('✅ Event added successfully:', response);
        this.message = '🎉 Event added successfully!';
        this.resetForm();
      },
      (error) => {
        console.error('Error adding event:', error);
        this.message = '❌ Error adding event. Try again.';
      }
    );
  }

  resetForm() {
    this.email = '';
    this.eventTitle = '';
    this.description = '';
    this.ticketPrice = null;
    this.location = '';
    this.totalSeats = null;
    this.eventDate = '';
    this.category = '';
    this.image = null;
    this.isApproved = false;
    this.message = '';
  }


  logout(): void {
    this.authservice.logOut();
    this.router.navigate(['/login']);
  }

  profile():void{
    this.router.navigate(['/profile'])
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
