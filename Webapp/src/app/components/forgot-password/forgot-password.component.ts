import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/authservice';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  host: { 'ngSkipHydration': 'true' },
})
export class ForgotPasswordComponent {
  formbuilder = inject(FormBuilder);
  message: string = '';
  routerr = inject(Router);
  authService = inject(AuthService);

  forgotPasswordForm = this.formbuilder.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor(private http: HttpClient, private router: Router) {}

  redirectToLogin(): void {
    this.router.navigate(['/login']);
  }

  onSubmit() {
    const emailControl = this.forgotPasswordForm.get('email');

    emailControl?.markAsTouched();
    emailControl?.updateValueAndValidity();

    if (this.forgotPasswordForm.valid) {
      const email = this.forgotPasswordForm.value.email;
      this.checkEmailAndSendLink(email!);
    } else {
      this.message = 'Please enter a valid email address.';
    }
  }

  checkEmailAndSendLink(email: string) {
    this.authService.checkEmailExistence(email)
      .subscribe({
        next: (response) => {
          if (response.exists) {
            this.sendResetLink(email);
          }
          else {
            this.message = 'User not found, please register.';
          }
        },
        error: (err) => {
          this.message = 'There was an error checking the email. Please try again later.';
        },

      });

  }

  sendResetLink(email: string) {
    this.authService.forgotpassword(email)
      .subscribe({
        next: (response) => {
          this.message = 'Password reset link has been sent to your email.';
        },
        error: (err) => {
          this.message = 'There was an error sending the reset link. Please try again later.';
        },
      });
  }
}
