
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/authservice';

import { EventService } from '../../services/eventapproval&add';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  trendingEvents: any[] = [];

  constructor(private authservice: AuthService, private router: Router, private eventService: EventService) {}

  ngOnInit(): void {
    this.loadTrendingEvents();
    this.loadEvents('Music');

    this.loadUpcomingEvents();
  }
    loadTrendingEvents(): void {
      this.eventService.getTrendingEvents().subscribe(
        (events) => {
          const baseBackendUrl = 'http://localhost:3000';

          this.trendingEvents = events.map(event => ({
            ...event,
            image: `${baseBackendUrl}${event.image}`
          }));

          console.log(this.trendingEvents);
        },
        (error) => {
          console.error("Error fetching trending events:", error);
        }
      );
    }


    bookEvent(eventId: string): void {
      console.log("Navigating to event details with ID:", eventId);
      this.router.navigate(['/eventdetails',eventId]);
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


  goToAddEvent(): void {
    this.router.navigate(['/eventrequest']);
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

  selectedCategory: string = 'Music';
  categories: string[] = ['Music', 'Education', 'Sports', 'Technology', 'Others'];
  events: any[] = [];




loadEvents(category: string): void {
  this.selectedCategory = category;
  const baseBackendUrl = 'http://localhost:3000';

  this.eventService.getEventsByCategory(category).subscribe(
    (events) => {
      this.events = events.map(event => ({
        ...event,
        image: event.image.startsWith('http') ? event.image : `${baseBackendUrl}${event.image}`
      }));

      console.log(this.events);
    },
    (error) => {
      console.error("Error fetching events:", error);
    }
  );
}



  upcomingEvents: any[] = [];
  noEvents: boolean = false;




loadUpcomingEvents(): void {
  this.eventService.getUpcomingEvents().subscribe(
    (events) => {
      const baseBackendUrl = 'http://localhost:3000';

      this.upcomingEvents = events.map(event => ({
        ...event,
        image: event.image.startsWith('http') ? event.image : `${baseBackendUrl}${event.image}`
      }));

      this.noEvents = events.length === 0;
      console.log(this.upcomingEvents);
    },
    (error) => {
      console.error("Error fetching upcoming events:", error);
      this.noEvents = true;
    }
  );
}










searchClicked: boolean = false;


  onSearchClick() {
    this.searchClicked = true;

    setTimeout(() => {
      this.router.navigate(['/searchevents'], { state: { keepSearch: true } });
    }, 1000);
  }


}
