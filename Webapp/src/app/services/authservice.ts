import { Injectable,inject } from '@angular/core';
import { HttpClient,HttpHeaders,HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { env } from 'process';
import { Observable } from 'rxjs';
import * as jwt_decode from 'jwt-decode';
import { tap } from 'rxjs/operators';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  http=inject(HttpClient);
  private tokenKey: string = 'auth-token';
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  register(name:string,email:string,password:string){
    return this.http.post(environment.apiUrl+'/auth/register',{
      name,email,password,
    });
  }
  checkEmailExistence(email: string): Observable<{ exists: boolean ,isSuspended?: boolean}> {
    return this.http.post<{ exists: boolean , isSuspended?: boolean }>(environment.apiUrl+'/auth/check-email', { email });
  }
  resetpassword(email:string,password:string){
    return this.http.post(environment.apiUrl+'/auth/reset-password',{
      email,
      password:password
    })
  }
  forgotpassword(email:string){
    return this.http.post(environment.apiUrl+'/auth/forgot-password',{
      email
    });
  }
  activateAccount(token: string) {
    return this.http.get(`${environment.apiUrl}/auth/activate?token=${token}`);
  }


  login(email: string, password: string) {
    return this.http.post<any>(environment.apiUrl+'/auth/login', { email, password }).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }




  get isLoggedIn(){
    let token=localStorage.getItem(this.tokenKey);
    if(token){
      return true;
    }
    return false;
  }

  get isAdmin(){
    let userData=localStorage.getItem("user");
    if(userData){
      return JSON.parse(userData).isAdmin;
    }
    return null;
  }
  isAdminn(): boolean {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user?.isAdmin || false;
  }
  get userName(){
    let userData=localStorage.getItem("user");
    if(userData){
      return JSON.parse(userData).name;
    }
    return null;
  }

  get userEmail(){
    let userData=localStorage.getItem("user");
    if(userData){
      return JSON.parse(userData).email;
    }
    return null;
  }

  logOut(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  getUserIdFromToken(): string | null {
    const token = localStorage.getItem('token');

    if (token) {
      try {
        const decoded: any = jwt_decode.jwtDecode(token);
        if (decoded && decoded.id) {
          return decoded.id;
        } else {
          console.error('User ID not found in token', decoded);
          return null;
        }
      } catch (error) {
        console.error('Error decoding token', error);
        return null;
      }
    } else {
      console.error('No token found in localStorage');
      return null;
    }
  }

  private apiUrl15 = 'http://localhost:3000/auth/allusers';
  getUsers(page: number, pageSize: number, search: string, isAdmin: boolean | null, isSuspended: boolean | null): Observable<any> {
    let url = `${this.apiUrl15}?page=${page}&pageSize=${pageSize}`;
    if (search) url += `&search=${search}`;
    if (isAdmin !== null) url += `&isAdmin=${isAdmin}`;
    if (isSuspended !== null) url += `&isSuspended=${isSuspended}`;

    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No authentication token found. Please log in.');
      return throwError(() => new Error('No authentication token found.'));
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get(url, { headers }).pipe(
      catchError((error) => {
        console.error('Error fetching users:', error);
        return throwError(() => error);
      })
    );
  }


updateUserStatus(userId: string, updateData: any): Observable<any> {
  const headers = new HttpHeaders().set('Authorization', `Bearer ${localStorage.getItem('token')}`);
  return this.http.put<any>(`http://localhost:3000/auth/users/${userId}/status`, updateData, { headers });
}

private appiUrl = 'http://localhost:3000/auth';

toggleSuspend(userId: string): Observable<any> {
  return this.http.patch(`${this.appiUrl}/users/${userId}/suspend`, {});
}
private baseUrlll = 'http://localhost:3000';
googleLogin(token: string): Observable<any> {
    return this.http.post(`${this.baseUrlll}/auth/google`, { token });
  }



}

