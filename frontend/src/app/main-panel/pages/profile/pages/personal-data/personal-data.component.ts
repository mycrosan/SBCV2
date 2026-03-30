import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgxMaskDirective } from 'ngx-mask';
import { AuthService } from '../../../../../core/services/auth.service';
import { AccountStateService } from '../../../../../core/services/account-state.service';
import { take } from 'rxjs/operators';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-personal-data',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, NgxMaskDirective, TranslatePipe],
  templateUrl: './personal-data.component.html',
  styleUrl: './personal-data.component.css',
})
export class PersonalDataComponent implements OnInit {
  private fb = inject(FormBuilder);
  private accountState = inject(AccountStateService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private translate = inject(TranslateService);

  saving = false;
  accountNumber = '12345-6';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    cpf: ['', [Validators.required]],
    phone: [''],
  });

  ngOnInit(): void {
    // Agora buscamos os dados do usuário logado (Sra. Capivara do db.json)
    this.accountState.user$.pipe(take(1)).subscribe((user) => {
      if (user) {
        this.form.patchValue({
          name: user.name ?? '',
          email: user.email ?? '',
          cpf: user.cpf ?? '',
          phone: user.phone ?? '',
        });
      }
    });

    // Mantemos o número da conta vindo do estado da conta
    this.accountState.account$.pipe(take(1)).subscribe((acc) => {
      if (acc) {
        this.accountNumber = (acc as any).accountNumber ?? '12345-6';
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const currentUserId = this.authService.currentUser()?.id;
    if (!currentUserId) return;

    this.saving = true;
    this.authService.updateUser(currentUserId, this.form.value as any).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open(this.translate.instant('COMMON.SUCCESS_SAVE'), 'OK', {
          duration: 4000,
          panelClass: 'paka-snackbar',
        });
      },
      error: () => {
        this.saving = false;
        this.snackBar.open(this.translate.instant('COMMON.ERROR_SAVE'), 'OK', {
          duration: 4000,
          panelClass: 'paka-snackbar-error',
        });
      }
    });
  }
}
