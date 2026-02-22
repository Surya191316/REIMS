import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { map, catchError, startWith, combineLatest, of, shareReplay } from 'rxjs';
import { ExpiryAlert } from '../expiry-alert/expiry-alert';
import { QuickLinks } from '../quick-links/quick-links';
import { TreatyService } from '../../../services/treaty.service';
import { RecoveryService } from '../../../services/recovery.service';
import { ReinsurerService } from '../../../services/reinsurer.service';

type ExpiredVM = { id: string; name: string; endDate: Date };

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ExpiryAlert, QuickLinks, RouterModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css'],
})
export class AdminDashboard {
  private treatyService = inject(TreatyService);
  private recoveryService = inject(RecoveryService);
  private reinsurerService = inject(ReinsurerService);

  // 1. Welcome Banner - Current Date and Time
  currentDate = new Date();
  currentTime = '';

  // Monthly trend data (last 6 months)
  monthlyData: number[] = [0, 0, 0, 0, 0, 0];

  // Reinsurer count
  reinsurerCount = 0;

  constructor() {
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
    this.calculateMonthlyData();
    this.loadReinsurerCount();
  }

  private updateTime() {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  }

  // Calculate monthly treaty data for last 6 months
  private calculateMonthlyData() {
    this.treatyService.list().subscribe({
      next: (treaties) => {
        console.log('[Admin Dashboard] Treaties loaded:', treaties.length);
        const now = new Date();
        const monthCounts = [0, 0, 0, 0, 0, 0]; // Last 6 months
        
        treaties.forEach(treaty => {
          const createdDate = new Date(treaty.startDate);
          const monthDiff = (now.getFullYear() - createdDate.getFullYear()) * 12 + 
                           (now.getMonth() - createdDate.getMonth());
          
          // Count treaties created in each of the last 6 months
          if (monthDiff >= 0 && monthDiff < 6) {
            monthCounts[5 - monthDiff]++;
          }
        });
        
        this.monthlyData = monthCounts;
        console.log('[Admin Dashboard] Monthly data:', this.monthlyData);
      },
      error: (err) => {
        console.error('[Admin Dashboard] Error loading treaties:', err);
      }
    });
  }

  // Load reinsurer count
  private loadReinsurerCount() {
    this.reinsurerService.list().subscribe({
      next: (reinsurers) => {
        this.reinsurerCount = reinsurers.length;
      },
      error: (err) => {
        console.error('[Admin Dashboard] Error loading reinsurers:', err);
      }
    });
  }

  // Get percentage for pie chart
  getPercentage(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }

  // Get bar height based on max value in dataset
  getBarHeight(index: number): number {
    const maxValue = Math.max(...this.monthlyData, 1);
    return (this.monthlyData[index] / maxValue) * 100;
  }

  // Get month label (e.g., "Jan", "Feb")
  getMonthLabel(monthsAgo: number): string {
    const date = new Date();
    date.setMonth(date.getMonth() - monthsAgo);
    return date.toLocaleDateString('en-US', { month: 'short' });
  }

  // Emit right away with startWith to render the shell immediately.
  // Also catch errors so the template still renders instead of disappearing.
  activeTreaties$ = this.treatyService.list().pipe(
    map(treaties => treaties.filter(t => t.status === 'ACTIVE').length),
    startWith(0),
    catchError(err => {
      console.error('[activeTreaties error]', err);
      return of(0);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  expiredTreaties$ = this.treatyService.list().pipe(
    map(treaties =>
      treaties
        .filter(t => t.status === 'EXPIRED')
        .map(t => ({
          id: t.treatyId,
          name: t.treatyId,
          endDate: new Date(t.endDate),
        }) as ExpiredVM)
    ),
    startWith([] as ExpiredVM[]),
    catchError(err => {
      console.error('[expiredTreaties error]', err);
      return of([] as ExpiredVM[]);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  pendingRecoveries$ = this.recoveryService.list().pipe(
    map(recoveries => recoveries.filter(r => r.status === 'PENDING').length),
    startWith(0),
    catchError(err => {
      console.error('[pendingRecoveries error]', err);
      return of(0);
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  // Optional: consolidate to a single view model to keep the template clean
  vm$ = combineLatest({
    active: this.activeTreaties$,
    pending: this.pendingRecoveries$,
    expired: this.expiredTreaties$,
  }).pipe(shareReplay({ bufferSize: 1, refCount: true }));
}