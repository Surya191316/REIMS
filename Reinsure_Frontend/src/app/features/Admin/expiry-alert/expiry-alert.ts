import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-expiry-alert',
  standalone: true, 
  imports: [CommonModule, RouterModule],
  templateUrl: './expiry-alert.html',
  styleUrl: './expiry-alert.css',
})
export class ExpiryAlert implements OnInit, OnChanges {

  @Input() expiredTreaties: { id: string; name: string; endDate: Date }[] = [];
  isLoading = false; // Changed to false - no artificial loading

  constructor(private router: Router) {}

  ngOnInit() {
    console.log('[Expiry Alert] ngOnInit');
  }

  ngOnChanges() {
    console.log('[Expiry Alert] ngOnChanges - Data length:', this.expiredTreaties.length);
  }

  // 4. Calculate days expired
  getDaysExpired(endDate: Date): number {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = today.getTime() - end.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  // Get urgency level class
  getUrgencyClass(endDate: Date): string {
    const days = this.getDaysExpired(endDate);
    if (days > 90) return 'critical';
    if (days > 30) return 'warning';
    return 'recent';
  }

  // Get urgency label
  getUrgencyLabel(endDate: Date): string {
    const days = this.getDaysExpired(endDate);
    if (days > 90) return 'Critical';
    if (days > 30) return 'Warning';
    return 'Recent';
  }

  // Action handlers
  onRenew(treatyId: string) {
    console.log('Renew treaty:', treatyId);
    // Navigate to renewal page or show renewal modal
    this.router.navigate(['/treaties/new'], { queryParams: { renew: treatyId } });
  }

  onViewDetails(treatyId: string) {
    console.log('View treaty details:', treatyId);
    this.router.navigate(['/treaties', treatyId]);
  }
}
