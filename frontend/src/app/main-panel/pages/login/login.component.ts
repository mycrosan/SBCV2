import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LoadingService } from '../../../core/services/loading.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, TranslatePipe],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';
  isAnimalMode = false;

  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  public translate = inject(TranslateService);

  toggleAnimalMode() {
    this.isAnimalMode = !this.isAnimalMode;
    this.errorMessage = '';
  }

  animalLogin() {
    this.email = 'user@pakabank.com';
    this.password = '1234';
    this.onSubmit();
  }

  onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = this.translate.instant('AUTH.ERROR_REQUIRED');
      return;
    }

    this.loadingService.show(this.translate.instant('AUTH.LOADING_VERIFY'));
    this.errorMessage = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (success) => {
        if (!success) {
          this.errorMessage = this.translate.instant('AUTH.ERROR_INVALID');
          this.loadingService.hide();
        } else {
          // O AuthService já navega para o dashboard em caso de sucesso
          this.loadingService.hide();
        }
      },
      error: (err) => {
        console.error('Erro no login:', err);
        this.errorMessage = this.translate.instant('AUTH.ERROR_CONNECTION');
        this.loadingService.hide();
      }
    });
  }
}
