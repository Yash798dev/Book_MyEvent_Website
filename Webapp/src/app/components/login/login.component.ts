
import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field'; // Import MatFormFieldModule
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/authservice';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AfterViewInit,  ElementRef, ViewChild,  PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { jwtDecode } from 'jwt-decode';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    CommonModule,
    FormsModule,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  host: { 'ngSkipHydration': 'true' }
})
export class LoginComponent implements AfterViewInit {

  @ViewChild('bgVideo', { static: false }) bgVideoRef!: ElementRef<HTMLVideoElement>;

  constructor(@Inject(PLATFORM_ID) private platformId: Object,private route: ActivatedRoute) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const videoEl = this.bgVideoRef?.nativeElement;

      if (videoEl) {
        // Ensure the video is muted and inline (required for autoplay)
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.playbackRate = 0.35; // half speed

        // Try to play the video
        videoEl
          .play()
          .then(() => {
            console.log('Video is playing');
          })
          .catch((err) => {
            console.warn('Autoplay failed:', err);
          });
      } else {
        console.warn('Video element is undefined');
      }
    }
  }



  formbuilder = inject(FormBuilder);
  router = inject(Router);
  authService = inject(AuthService);
  isSuspended: boolean = false;
  isSubmitted = false;
  activationMessage: string | null = null;
  errorMessage: string | null = null;


  loginForm: FormGroup<{
    email: FormControl<string | null>;
    password: FormControl<string | null>;
  }> = this.formbuilder.group({
    email: this.formbuilder.control('', [Validators.required, Validators.email]),
    password: this.formbuilder.control('', [Validators.required]),
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['activated']) {
        this.activationMessage = 'Your account has been successfully activated. Please log in.';
      }
    });
    this.initializeGoogleSignIn();
  }

  login() {
    this.isSubmitted = true;

    if (this.loginForm.invalid) {
      this.markFormControlsAsTouched();
      return;
    }

    const { email, password } = this.loginForm.value;


    this.authService
      .login(this.loginForm.value.email!, this.loginForm.value.password!)
      .subscribe({
        next: (result: any) => {
          if (!result.user.isActivated) {
            this.errorMessage = 'Please activate your account. Check your email for the activation link.';
            return;
          }
        if (result.user.isSuspended) {
          this.errorMessage = 'Your account is suspended by Admin';
          return;
        }

          localStorage.setItem('token', result.token);
          localStorage.setItem('user', JSON.stringify(result.user));
        if (result.user.isAdmin) {
          this.router.navigate(['/admindetails']);
        } else {
          this.router.navigate(['/home']);
        }
        },
        error: (error) => {
          console.error('Login error:', error);

          if (error.error.error) {
            this.errorMessage = error.error.error;
          } else {
            this.errorMessage = 'Invalid email or password. Please try again.';
          }
        if (error.status === 403 && error.error.error.includes('suspended')) {
          this.errorMessage = 'Your account is suspended. Please contact support.';
        }
        },
      });
  }

  private markFormControlsAsTouched(): void {
    Object.keys(this.loginForm.controls).forEach((key) => {
      const control = this.loginForm.get(
        key as keyof typeof this.loginForm.controls
      );
      control?.markAsTouched();
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }




  initializeGoogleSignIn() {
    // Make sure google object is loaded
    (window as any).google.accounts.id.initialize({
      client_id: 'GOOGLE_CLIENT_SECRETID', // Replace with your actual Google client ID
      callback: this.handleCredentialResponse.bind(this),
      auto_select: false
    });

    (window as any).google.accounts.id.renderButton(
      document.getElementById("googleBtn"),
      {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill"
      }
    );
  }

  handleCredentialResponse(response: any) {
    const token = response.credential;

    this.authService.googleLogin(token).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        const user: any = jwtDecode(res.token);
        console.log('User logged in via Google:', user);
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error('Google login failed:', err);
        alert('Google login failed.');
      }
    });
  }



}
