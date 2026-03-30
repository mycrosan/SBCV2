import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccountStateService } from '../../../core/services/account-state.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgxMaskDirective } from 'ngx-mask';
import { take } from 'rxjs/operators';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxMaskDirective, PageHeaderComponent, TranslateModule],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.css'],
})
export class TransferComponent {
  private fb = inject(FormBuilder);
  private accountState = inject(AccountStateService);
  private snackBar = inject(MatSnackBar);
  private translate = inject(TranslateService);

  account$ = this.accountState.account$;
  destinationAccounts = ['Conta Corrente 0012', 'Conta Poupança 5021', 'Conta Empresa 7770'];

  form = this.fb.group({
    destinationAccount: ['', [Validators.required]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01), this.balanceValidator()]],
    description: [''],
  });

  isTransfering = signal(false);

  private balanceValidator(): any {
    return (control: any) => {
      if (!control.value) return null;
      const amount = Number(String(control.value).replace(/\./g, '').replace(',', '.'));
      const balance = (this.accountState as any).accountSubject?.getValue()?.balance ?? 0;
      if (amount > balance) {
        return { exceedBalance: true };
      }
      return null;
    };
  }

  submit(): void {
    if (this.form.invalid) {
      if (this.form.get('amount')?.hasError('exceedBalance')) {
        this.snackBar.open(`❌ ${this.translate.instant('TRANSFER.ERROR_EXCEED_BALANCE')}`, this.translate.instant('COMMON.CANCEL'), {
          duration: 5000,
          panelClass: 'capivara-snackbar',
        });
      }
      return;
    }
    this.isTransfering.set(true);

    const destinationAccount = this.form.get('destinationAccount')!.value as string;
    const rawAmount = this.form.get('amount')!.value;
    const amount = rawAmount == null ? NaN : Number(String(rawAmount).replace(/\./g, '').replace(',', '.'));
    const description = (this.form.get('description')!.value as string) || '';

    this.accountState.account$.pipe(take(1)).subscribe((acc) => {
      if (!acc) {
        this.isTransfering.set(false);
        this.snackBar.open(this.translate.instant('TRANSFER.ERROR_INVALID_ACCOUNT'), this.translate.instant('COMMON.CANCEL'), {
          duration: 4000,
          panelClass: 'capivara-snackbar'
        });
        return;
      }
      if (isNaN(amount) || amount <= 0) {
        this.isTransfering.set(false);
        this.snackBar.open(this.translate.instant('TRANSFER.ERROR_INVALID_VALUE'), this.translate.instant('COMMON.CANCEL'), {
          duration: 4000,
          panelClass: 'capivara-snackbar'
        });
        return;
      }

      this.accountState.transfer(destinationAccount, amount, description).subscribe({
        next: () => {
          this.isTransfering.set(false);
          this.form.reset();
          this.snackBar.open(`✅ ${this.translate.instant('TRANSFER.SUCCESS_TRANSFER')}`, 'OK', {
            duration: 6000,
            panelClass: 'capivara-snackbar',
          });
        },
        error: (err) => {
          this.isTransfering.set(false);
          const errorMsg = err?.message || this.translate.instant('TRANSFER.ERROR_TRANSFER_FAIL');
          this.snackBar.open(`❌ ${errorMsg}`, this.translate.instant('COMMON.CANCEL'), {
            duration: 5000,
            panelClass: 'capivara-snackbar',
          });
        },
      });
    });
  }
}
