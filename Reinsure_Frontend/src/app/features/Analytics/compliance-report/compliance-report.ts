
import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild
} from '@angular/core';
import {  ComplianceRules, ComplianceApiService } from '../../../services/compliance.service';

import type { ComplianceIssue, AnalyticsData } from '../../../models/analytics.model';
import type { FinanceFilters } from '../../../models/finance.model';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MaterialModule } from '../../../models/material.module';
import { MatChipsModule } from '@angular/material/chips';
import { FinanceDashboard } from '../../Financial-Report/finance-dashboard/finance-dashboard';
import { FormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import * as echarts from 'echarts';

@Component({
  selector: 'app-compliance-report',
  templateUrl: './compliance-report.html',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    FinanceDashboard,
    MaterialModule,
    MatChipsModule,
    FormsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  styleUrls: ['./compliance-report.css']
})
export class ComplianceReport implements OnInit, AfterViewInit, OnDestroy {
  issues: ComplianceIssue[] = [];
  summary = { LOW: 0, MEDIUM: 0, HIGH: 0, total: 0 };
  loading = false;
  errorMsg?: string;

  filters: FinanceFilters = {};

  rules: ComplianceRules = {
    maxPendingDays: 60,
    minUtilization: 0.30,
    maxOutstandingPerTreaty: 0,
    maxLossRatio: 1.2
  };

  displayedColumns = ['id', 'entityType', 'entityId', 'severity', 'detectedAt', 'message'];

  // ----- Chart refs & instances -----
  @ViewChild('severityPieRef', { static: true }) severityPieRef!: ElementRef<HTMLDivElement>;

  private severityChart?: echarts.ECharts;
  private resizeObserver?: ResizeObserver;
  private chartsReady = false;

  constructor(
    private compliance: ComplianceApiService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    // Start empty — data loads only when both From and To dates are selected
    this.issues = [];
    this.summary = { LOW: 0, MEDIUM: 0, HIGH: 0, total: 0 };
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.initCharts();
        this.chartsReady = true;
        this.updateSeverityChart();

        this.resizeObserver = new ResizeObserver(() => {
          this.severityChart?.resize();
        });
        this.resizeObserver.observe(this.severityPieRef.nativeElement);

        window.addEventListener('resize', this.onWindowResize);
      }, 0);
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.onWindowResize);
      this.resizeObserver?.disconnect();
      this.severityChart?.dispose();
    }
  }

  // ---------- Chart Initialization ----------
  private initCharts(): void {
    this.severityChart = echarts.init(this.severityPieRef.nativeElement);

    // Severity Distribution Doughnut
    this.severityChart.setOption({
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(10,30,72,0.9)',
        borderColor: 'rgba(100,160,255,0.2)',
        textStyle: { color: '#e2eaff' },
        formatter: '{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'horizontal',
        bottom: 5,
        textStyle: { color: '#8aa4d0', fontSize: 11 }
      },
      series: [{
        name: 'Severity',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: 'rgba(10,30,72,0.8)', borderWidth: 2 },
        label: { color: '#c8d5f0', fontSize: 12, formatter: '{b}\n{c}' },
        labelLine: { lineStyle: { color: 'rgba(100,160,255,0.3)' } },
        emphasis: {
          label: { fontSize: 14, fontWeight: 'bold' },
          itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' }
        },
        data: []
      }]
    });
  }

  // ---------- Chart Update ----------
  private updateSeverityChart(): void {
    if (!this.severityChart) return;
    const data = [
      { value: this.summary.LOW, name: 'LOW', itemStyle: { color: '#a5d6a7' } },
      { value: this.summary.MEDIUM, name: 'MEDIUM', itemStyle: { color: '#ffcc80' } },
      { value: this.summary.HIGH, name: 'HIGH', itemStyle: { color: '#ef9a9a' } },
    ].filter(d => d.value > 0);

    this.severityChart.setOption({
      series: [{ data }]
    });
  }

  private onWindowResize = () => {
    this.severityChart?.resize();
  };

  // ---------- Existing actions ----------
  clearFilters(): void {
    this.filters = { from: '', to: '' } as any;
    this.issues = [];
    this.summary = { LOW: 0, MEDIUM: 0, HIGH: 0, total: 0 };
    this.updateSeverityChart();
  }

  refresh(): void {
    // Only load data when BOTH From and To dates are provided
    if (!this.filters.from || !this.filters.to) {
      this.issues = [];
      this.summary = { LOW: 0, MEDIUM: 0, HIGH: 0, total: 0 };
      this.updateSeverityChart();
      return;
    }

    this.loading = true;
    this.errorMsg = undefined;

    this.compliance.listIssues(this.filters, this.rules).subscribe({
      next: (res: AnalyticsData<ComplianceIssue[]>) => {
        this.issues = res.data ?? [];
        this.summary = this.compliance.summarize(this.issues);
        this.loading = false;
        this.updateSeverityChart();
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load compliance issues.';
        this.loading = false;
      }
    });
  }
  exportCSV(): void {
  // Use server CSV export with filters (no Blob in the client)
  this.compliance.exportIssuesCSV(this.filters);
}

  // exportCSV(): void {
  //   if (isPlatformBrowser(this.platformId)) {
  //   const blob = this.compliance.exportIssuesCSV(this.issues);
  //   const url = URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.download = 'compliance_issues.csv';
  //   a.href = url;
  //   a.click();
  //   URL.revokeObjectURL(url);
  // }
  // }
  trackById(_: number, i: ComplianceIssue) { return i.id; }
}

