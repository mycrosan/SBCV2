import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgxMaskDirective } from 'ngx-mask';
import { LoanService } from '../../../core/services/loan.service';
import { AccountStateService } from '../../../core/services/account-state.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-loan',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, NgxMaskDirective, PageHeaderComponent, TranslateModule],
  templateUrl: './loan.component.html',
  styleUrls: ['./loan.component.css'],
})
export class LoanComponent {
  loanLimit = signal(180000);
  private fb = inject(FormBuilder);
  private loanService = inject(LoanService);
  private accountState = inject(AccountStateService);
  private snackBar = inject(MatSnackBar);
  private translate = inject(TranslateService);

  form = this.fb.group({
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    installments: [null as number | null, [Validators.required, Validators.min(1)]],
    monthlyRate: [1.99, [Validators.required, Validators.min(0)]],
  });

  installmentOptions = [6, 12, 18, 24, 36, 48];
  calculation: { monthly: number; total: number } | null = null;
  loading = false;

  calculate(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { amount, installments, monthlyRate } = this.form.value;
    try {
      this.calculation = this.loanService.calculate(amount!, installments!, monthlyRate!);
    } catch (err: any) {
      const errorMsg = err?.message || this.translate.instant('LOAN.ERROR_APPLY_FAIL');
      this.snackBar.open(`❌ ${errorMsg}`, this.translate.instant('COMMON.CANCEL'), {
        duration: 4000,
        panelClass: 'capivara-snackbar',
      });
    }
  }

  apply(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { amount } = this.form.value;
    this.loading = true;
    this.accountState.applyLoan(amount!).subscribe({
      next: () => {
        this.loading = false;
        this.form.reset({ installments: null, monthlyRate: 1.99, amount: null });
        this.calculation = null;
        this.snackBar.open(`✅ ${this.translate.instant('LOAN.SUCCESS_APPLY')}`, 'OK', {
          duration: 6000,
          panelClass: 'capivara-snackbar',
        });
      },
      error: (err) => {
        this.loading = false;
        const errorMsg = err?.message || this.translate.instant('LOAN.ERROR_APPLY_FAIL');
        this.snackBar.open(`❌ ${errorMsg}`, this.translate.instant('COMMON.CANCEL'), {
          duration: 5000,
          panelClass: 'capivara-snackbar',
        });
      },
    });
  }
}
