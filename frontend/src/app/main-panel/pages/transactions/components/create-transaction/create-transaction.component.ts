import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { NgxMaskDirective } from 'ngx-mask'
import { TransactionTypes } from '../../constants/transaction-types.enum';
import { Transaction } from '../../models/transaction.model';
import { TransactionsService } from '../../services/transactions.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { LoadingService } from '../../../../../core/services/loading.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-create-transaction',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatSelectModule,
    NgxMaskDirective,
    DatePipe,
    MatSnackBarModule,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './create-transaction.component.html',
  styleUrl: './create-transaction.component.css',
})
export class CreateTransactionComponent {
  private readonly transactionsService = inject(TransactionsService);
  private readonly loadingService = inject(LoadingService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialogRef = inject(MatDialogRef<CreateTransactionComponent>);
  readonly data = inject(MAT_DIALOG_DATA, { optional: true });
  readonly id = this.data?.id;

  form = new FormGroup({
    date: new FormControl(new Date().toISOString().split('T')[0], {
      validators: [Validators.required],
      nonNullable: true,
    }),
    description : new FormControl('', {
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
      ],
      nonNullable: true,
    }),
    amount: new FormControl(0, {
      validators: Validators.required,
      nonNullable: true,
    }),
    type: new FormControl<TransactionTypes | null>(null, {
      validators: Validators.required
    })
  });
  transactionTypesEnum = TransactionTypes;

  onSubmit() {
    if (this.form.valid) {
      this.loadingService.show('Processando transação...');

      const formValue = this.form.getRawValue();
      const payload: Omit<Transaction, 'id'> = {
        ...formValue,
        amount:
          formValue.type === TransactionTypes.EXPENSE 
            ? -Math.abs(formValue.amount) 
            : Math.abs(formValue.amount),
          type: formValue.type!,
      };

      this.transactionsService
        .createTransaction(payload)
        .subscribe({
        next: () => {
          this.snackBar.open('Transação realizada com sucesso!', 'Fechar', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
          });
          this.form.reset();
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error('Erro ao criar transação:', err);
          this.snackBar.open('Ocorreu um erro ao processar a transação.', 'Fechar', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        },
        complete: () => {
          this.loadingService.hide();
        },
      });
    }
  }

  backToList() {
    this.dialogRef.close();
  }
}

