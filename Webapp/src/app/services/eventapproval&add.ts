import { Injectable,PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { HttpHeaders } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Inject } from '@angular/core';
import { of } from 'rxjs';


// ─── Define your response types here ───
export interface Booking {
  eventTitle: string;
  seats: number[];
  eventDate: string;
  location: string;
}

export interface EventRequest {
  eventName: string;
  description: string;
  status: string;
  createdAt: string;
}

export interface ProfileResponse {
  name: string;
  email: string;
  bookings: Booking[];
  eventRequests: EventRequest[];
}
@Injectable({
  providedIn: 'root',
})
export class EventService {
  private baseUrl1 = 'http://localhost:3000/addevent';
  private baseUrl2 = 'http://localhost:3000/eventapproval';

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {}

  requestEventApproval(eventData: any): Observable<any> {
    return this.http.post(`${this.baseUrl2}/request-event`, eventData);
  }


  checkEventStatus(email: string, eventName: string): Observable<any> {
    const params = new HttpParams()
      .set('email', email)
      .set('eventName', eventName);

    return this.http.get(`${this.baseUrl2}/check-approval-status`, { params });
  }


  addEventDetails(eventData: any): Observable<any> {
    return this.http.post(`${this.baseUrl1}/add-event`, eventData);
  }



  private baseUrl3 = 'http://localhost:3000/addevent/trending-events';
  getTrendingEvents(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl3);
  }


  getEventsByCategory(category: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl1}/events-by-category?category=${category}`);
  }

  getUpcomingEvents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl1}/upcoming-events`);
  }



  private baseUrl4 = 'http://localhost:3000/eventdetails';

  getEventDetails(eventId: string): Observable<any> {
    return this.http.get(`${this.baseUrl4}/event/${eventId}`);
  }


  bookSeats(eventId: string, selectedSeats: number[], paymentMethod: string): Observable<any> {
    return this.http.post(`${this.baseUrl4}/bookseats`, { eventId, selectedSeats, paymentMethod});
  }


  private baseUrl5 = 'http://localhost:3000/eventdetails/bookticket';
  bookTicket(bookingData: { eventId: string; email: string; seats: number[] }): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.post(`${this.baseUrl5}`, bookingData, { headers });
  }





  private baseUrl6 = 'http://localhost:3000/eventdetails/events';

  getEvents(): Observable<any> {
    return this.http.get(`${this.baseUrl6}`);
  }

  getFilteredEvents(search: string, date: string, minPrice: number | null, maxPrice: number | null): Observable<any> {
    let params: any = {};
    if (search) params.search = search;
    if (date) params.date = date;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    return this.http.get(`${this.baseUrl6}`, { params });
  }




  private apiUrl = "http://localhost:3000/api/payment/charge";


  processPayment(amount: number, paymentMethodId: string, paymentType: string): Observable<any> {
    return this.http.post(this.apiUrl, { amount, paymentMethodId, paymentType });
  }





  private baseurl8 = 'http://localhost:3000/eventapproval/event-approvals';


    getEventApprovals(): Observable<any> {
      return this.http.get(this.baseurl8);
    }

    updateEventStatus(id: string, status: string): Observable<any> {
      return this.http.put(`${this.baseurl8}/${id}`, { status });
    }



    private baseUrrrl = 'http://localhost:3000/eventapproval'; // Change if your backend uses a different base URL

getUserProfile(): Observable<ProfileResponse | null> {
    // Only run localStorage in the browser
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (!token) {
        // no token → no profile
        return of(null);
      }

      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      return this.http.get<ProfileResponse>(`${this.baseUrrrl}/profile`, { headers });
    }

    // SSR or no-browser fallback
    return of(null);
  }
}
