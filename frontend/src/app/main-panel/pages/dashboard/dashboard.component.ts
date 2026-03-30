import { Component, DestroyRef, inject, OnInit, signal, effect, ChangeDetectionStrategy, computed, ViewChild, ElementRef } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { Transaction } from '../transactions/models/transaction.model';
import { DatePipe } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule, DecimalPipe } from '@angular/common';
import { AccountStateService } from '../../../core/services/account-state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { CreditCardInvoiceComponent } from './components/credit-card-invoice/credit-card-invoice.component';
import { DashboardService } from './services/dashboard.service';
import { Account } from './models/account.model';
import { TranslateModule } from '@ngx-translate/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    DatePipe,
    FormsModule,
    DecimalPipe,
    MatSortModule,
    MatIconModule,
    CreditCardInvoiceComponent,
    TranslateModule,
    CommonModule,
    MatSnackBarModule,
    RouterModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly accountState = inject(AccountStateService);
  private readonly dashboardService = inject(DashboardService);
  private readonly snackBar = inject(MatSnackBar);

  @ViewChild('invoiceSection') invoiceSection!: ElementRef;

  accountData = toSignal<Account | undefined>(this.dashboardService.getAccount(), {initialValue: undefined});
  userData = toSignal(this.accountState.user$, { initialValue: null });

  transactions = signal<Transaction[]>([]);

  search = signal('');
  sortState = signal<Sort>({ active: 'date', direction: 'desc' });

  isBalanceVisible = signal(true);

  totalIncome = computed(() => {
    return this.transactions()
      .filter((item) => item.amount > 0)
      .reduce((sum, item) => sum + item.amount, 0);
  });

  totalExpense = computed(() => {
    return this.transactions()
      .filter((item) => item.amount < 0)
      .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  });

  sortedFilteredTransactions = computed(() => {
    const filtered = this.transactions().filter((item) =>
      item.description.toLowerCase().includes(this.search().toLowerCase())
    );
    return this.sortTransactions(filtered, this.sortState());
  });

  constructor() {
    effect(() => {
      console.log('A visibilidade do extrato mudou para:', this.isBalanceVisible());
    });
  }

  toogleBalance(): void {
    this.isBalanceVisible.update((visible) => !visible);
  }

  scrollToInvoice(): void {
    this.invoiceSection.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  showUnderConstruction(): void {
    this.snackBar.open('Funcionalidade em construção! 🐾', 'OK', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['capivara-snackbar']
    });
  }

  ngOnInit(): void {
    this.accountState.transactions$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((transactions) => {
        this.transactions.set(transactions);
      });
  }

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  updateSearch(value: string): void {
    this.search.set(value);
  }

  private sortTransactions(items: Transaction[], sort: Sort): Transaction[] {
    const data = [...items];

    if (!sort.active || !sort.direction) {
      return data;
    }

    const isAsc = sort.direction === 'asc';

    return data.sort((a, b) => {
      switch (sort.active) {
        case 'date':
          return this.compare(new Date(a.date).getTime(), new Date(b.date).getTime(), isAsc);
        case 'description':
          return this.compare(a.description.toLowerCase(), b.description.toLowerCase(), isAsc);
        case 'amount':
          return this.compare(a.amount, b.amount, isAsc);
        default:
          return 0;
      }
    });
  }

  private compare(a: number | string, b: number | string, isAsc: boolean): number {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }
}
