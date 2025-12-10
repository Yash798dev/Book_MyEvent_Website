import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { RequestapprovalComponent } from './components/requestapproval/requestapproval.component';
import { AddeventComponent } from './components/addevent/addevent.component';
import { EventdetailsComponent } from './components/eventdetails/eventdetails.component';
import { PaymentoptionsComponent } from './components/paymentoptions/paymentoptions.component';
import { SearcheventsComponent } from './components/searchevents/searchevents.component';
import { AdmindetailsComponent } from './components/admindetails/admindetails.component';
import { ProfileComponent } from './components/profile/profile.component';
import { ProfiledetailsComponent } from './components/profiledetails/profiledetails.component';
export const routes: Routes = [
  {
    path:"home",
    component:HomeComponent,
},
{
  path:"login",
  component:LoginComponent,
},
{
  path:"register",
  component:RegisterComponent,
},
{
  path:"forgotpassword",
  component:ForgotPasswordComponent,
},
{
  path:"reset-password",
  component:ResetPasswordComponent,
},
{
  path:"eventrequest",
  component:RequestapprovalComponent,
},
{
  path:"addevent",
  component:AddeventComponent,
},
{
  path:"eventdetails/:id",
  component:EventdetailsComponent,
},
{
  path:"paymentselection/:id",
  component:PaymentoptionsComponent,
},
{
  path:"searchevents",
  component:SearcheventsComponent,
},
{
  path:"admindetails",
  component:AdmindetailsComponent,
},
{
  path:"profiledetails",
  component:ProfiledetailsComponent,
}
];
