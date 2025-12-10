import { Component, NgModule } from '@angular/core';
import { EventService } from '../../services/eventapproval&add';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/authservice';
@Component({
  selector: 'app-requestapproval',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './requestapproval.component.html',
  styleUrl: './requestapproval.component.scss'
})
export class RequestapprovalComponent {
  requestData = { name: '', email: '', eventName: '' };
  errorMessage = '';

  constructor(private http: HttpClient, private router: Router,private authservice:AuthService) {}

  requestApproval() {
    this.http.post('http://localhost:3000/eventapproval/request-event', this.requestData)
      .subscribe({
        next: (response) => {
          alert('Approval request sent successfully!');
          this.resetForm();
          this.router.navigate(['/add-event']);
        },
        error: (error) => {
          this.errorMessage = 'Error sending request. Please try again.';
          console.error('Request Error:', error);
        }
      });
  }

  resetForm() {
    this.requestData = { name: '', email: '', eventName: '' };
  }
  addevent(): void {
    this.router.navigate(['/addevent']);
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
