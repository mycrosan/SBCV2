import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ListTransactionsComponent } from './components/list-transactions/list-transactions.component';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [ListTransactionsComponent],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TransactionsComponent {}
