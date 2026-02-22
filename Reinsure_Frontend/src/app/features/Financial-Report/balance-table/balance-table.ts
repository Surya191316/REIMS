import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, OnInit } from '@angular/core';
import { BalanceRow, FinanceFilters } from '../../../models/finance.model';
import { FinanceService } from '../../../services/finance.service';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Observable, tap } from 'rxjs';

@Component({
  selector: 'app-balance-table',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe
  ],
  templateUrl: './balance-table.html',
  styleUrl: './balance-table.css',
})
export class BalanceTable implements OnInit, OnChanges {
  @Input() filters: FinanceFilters = {};
  @Input() groupBy: 'reinsurer' | 'treaty' = 'reinsurer';
  @Output() rowsChanged = new EventEmitter<BalanceRow[]>();

  rows$!: Observable<BalanceRow[]>; 
  
  displayedColumns = ['label', 'cededPremiums', 'recoveries', 'outstanding', 'treaties'];

  constructor(private financeService: FinanceService) {}
  
  ngOnInit(): void {
    this.load();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filters'] || changes['groupBy']) {
      this.load();
    }
  }

  load(): void {
    // We assign the stream directly to rows$. 
    // The 'tap' operator ensures your rowsChanged event still fires for other modules.
    this.rows$ = this.financeService.getBalanceTable().pipe(
      tap(rows => this.rowsChanged.emit(rows))
    );
  }
}