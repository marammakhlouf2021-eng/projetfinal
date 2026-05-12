import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const role = route.data['role'];
    const userStr = localStorage.getItem('utilisateur');

    if (!userStr) {
      this.redirectToLogin(role);
      return false;
    }

    const user = JSON.parse(userStr);

    if (user.role !== role) {
      this.redirectToLogin(role);
      return false;
    }

    return true;
  }

  private redirectToLogin(role: string) {
    switch (role) {
      case 'admin':          this.router.navigate(['/admin']); break;
      case 'administration': this.router.navigate(['/login-adminis']); break;
      case 'professeur':     this.router.navigate(['/login-professeur']); break;
      case 'etudiant':       this.router.navigate(['/login-etudiant']); break;
      default:               this.router.navigate(['/']);
    }
  }
}