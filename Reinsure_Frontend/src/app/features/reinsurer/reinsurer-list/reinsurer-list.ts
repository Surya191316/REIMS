import { Component, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Reinsurer } from '../../../models/reinsurer.model';
import { ReinsurerService } from '../../../services/reinsurer.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { QuickLinks } from '../../Admin/quick-links/quick-links';

@Component({
  selector: 'app-reinsurer-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule, QuickLinks],
  templateUrl: './reinsurer-list.html',
  styleUrl: './reinsurer-list.css',
})
export class ReinsurerList implements OnInit {
  displayedColumns = ['reinsurerId', 'name', 'contactInfo', 'actions'];
  dataSource = new MatTableDataSource<Reinsurer>([]);

  constructor(private reinsurerService: ReinsurerService, private router: Router) {}

  ngOnInit(): void {
    this.reinsurerService.list().subscribe(res => this.dataSource.data = res);
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
  }

  go(id: string | number) {
    if (id === null || id === undefined) return;
    const slug = encodeURIComponent(String(id));
    this.router.navigate(['/reinsurers', slug]);
  }
}