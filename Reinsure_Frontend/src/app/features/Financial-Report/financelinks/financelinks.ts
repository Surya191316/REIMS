import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { BalanceTable } from '../balance-table/balance-table';
import { FinanceDashboard } from '../finance-dashboard/finance-dashboard';
import { FinanceService } from '../../../services/finance.service';
import { RecoveryService } from '../../../services/recovery.service';

@Component({
  selector: 'app-financelinks',
  standalone: true,
  imports: [CommonModule, MatCardModule, DecimalPipe, RouterLink, BalanceTable, FinanceDashboard],
  templateUrl: './financelinks.html',
  styleUrl: './financelinks.css',
})
export class Financelinks {
  private financeService = inject(FinanceService);
  private recoveryService = inject(RecoveryService);

  // Banner
  currentDate = new Date();
  currentTime = '';

  // Financial metrics
  cededPremiums = 0;
  totalRecoveries = 0;
  outstandingBalance = 0;

  // Recovery counts
  pendingRecoveries = 0;
  completedRecoveries = 0;
  disputedRecoveries = 0;

  constructor() {
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
    this.loadFinancialMetrics();
    this.loadRecoveryCounts();
  }

  private updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  private loadFinancialMetrics(): void {
    this.financeService.getSummary().subscribe({
      next: (m) => {
        this.cededPremiums = m.cededPremiums;
        this.totalRecoveries = m.recoveries;
        this.outstandingBalance = m.outstandingBalance;
      },
      error: (e) => console.error('[Financelinks] summary error', e),
    });
  }

  private loadRecoveryCounts(): void {
    this.recoveryService.list().subscribe({
      next: (list) => {
        this.pendingRecoveries = list.filter((r) => r.status === 'PENDING').length;
        this.completedRecoveries = list.filter((r) => r.status === 'COMPLETED').length;
        this.disputedRecoveries = list.filter((r) => r.status === 'DISPUTED').length;
      },
      error: (e) => console.error('[Financelinks] recovery error', e),
    });
  }

  /** Cumulative % for pie-chart conic-gradient stops */
  getRecoveryPct(type: 'completed' | 'pending'): number {
    const total = this.completedRecoveries + this.pendingRecoveries + this.disputedRecoveries;
    if (total === 0) return type === 'completed' ? 33 : 66;
    if (type === 'completed') return (this.completedRecoveries / total) * 100;
    return ((this.completedRecoveries + this.pendingRecoveries) / total) * 100;
  }

  /** Horizontal bar width relative to the largest value */
  getBarWidth(type: 'premiums' | 'recoveries' | 'outstanding'): number {
    const max = Math.max(this.cededPremiums, this.totalRecoveries, this.outstandingBalance, 1);
    const map: Record<string, number> = {
      premiums: this.cededPremiums,
      recoveries: this.totalRecoveries,
      outstanding: this.outstandingBalance,
    };
    return (map[type] / max) * 100;
  }
}