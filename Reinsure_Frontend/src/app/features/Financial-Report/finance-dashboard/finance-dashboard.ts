import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, UserInfo } from '../../../services/auth.service';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './finance-dashboard.html',
  styleUrls: ['./finance-dashboard.css'],
})
export class FinanceDashboard {
  private auth = inject(AuthService);
  private router = inject(Router);

  user: UserInfo | null = null;

  constructor() {
    this.user = this.auth.getUser();
  }

  onLogout(): void {
    this.auth.clearUser();
    this.router.navigate(['/login']);
  }
}