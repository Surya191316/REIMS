import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { Treaty } from '../../../models/treaty.model';
import { TreatyService } from '../../../services/treaty.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ChangeDetectorRef } from '@angular/core';
import { QuickLinks } from '../../Admin/quick-links/quick-links';

@Component({
  selector: 'app-treaty-list',standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    QuickLinks
  ],
  templateUrl: './treaty-list.html',
  styleUrl: './treaty-list.css',
})
export class TreatyList implements OnInit {
  displayedColumns = ['treatyId', 'reinsurerName', 'treatyType', 'coverageLimit', 'period', 'status', 'actions'];
  dataSource = new MatTableDataSource<Treaty>([]);
  loading = false;

  status: string = '';
  type: string = '';
  reinsurer: string = '';

  stats = {
    active: 0,
    expired: 0,
    archived: 0,
    total: 0
  };

  allTreaties: Treaty[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private treatyService: TreatyService,
    private cdr: ChangeDetectorRef,private router: Router
  ) {}

  ngOnInit(): void {
    this.fetch();
  }

fetch(): void {
  this.loading = true;
  this.treatyService.list().subscribe(res => {
    this.allTreaties = res;
    this.calculateStats(res);
    
    let filtered = res;

    if (this.status) {
      filtered = filtered.filter(t => t.status === this.status);
    }
    if (this.type) {
      filtered = filtered.filter(t => t.treatyType === this.type);
    }
    if (this.reinsurer) {
      filtered = filtered.filter(t =>
        t.reinsurerName.toLowerCase().includes(this.reinsurer.toLowerCase())
      );
    }

    this.dataSource = new MatTableDataSource(filtered);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.loading = false;
  });
}

calculateStats(treaties: Treaty[]): void {
  this.stats.active = treaties.filter(t => t.status === 'ACTIVE').length;
  this.stats.expired = treaties.filter(t => t.status === 'EXPIRED').length;
  this.stats.archived = treaties.filter(t => t.status === 'ARCHIVED').length;
  this.stats.total = treaties.reduce((sum, t) => sum + t.coverageLimit, 0);
}

clearFilters(): void {
  this.status = '';
  this.type = '';
  this.reinsurer = '';
  this.fetch();
}

hasActiveFilters(): boolean {
  return !!(this.status || this.type || this.reinsurer);
}

getDuration(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  
  if (years > 0) {
    return `${years}y ${months}m`;
  }
  return `${months}m`;
}

go(id: string | number) {
  if (id === null || id === undefined) return;
  const slug = encodeURIComponent(String(id));
  this.router.navigate(['/treaties', slug]);
}

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }
}