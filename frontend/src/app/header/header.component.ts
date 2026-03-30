import { isPlatformBrowser } from '@angular/common';
import { Component, DestroyRef, inject, PLATFORM_ID, Output, EventEmitter } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AccountStateService } from '../core/services/account-state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../core/services/auth.service';
import { TranslateModule, TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, TranslatePipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly accountState = inject(AccountStateService);
  readonly authService = inject(AuthService);
  private readonly platformId = inject(PLATFORM_ID);
  
  @Output() toggleSidebar = new EventEmitter<void>();


  accountName = 'Cliente';
  isLight = false;

  constructor(
    private readonly translate: TranslateService,
  ) {
    // Agora usamos o dado do usuário logado do AuthService, que vem do db.json > users
    const user = this.authService.currentUser();
    if (user) {
      this.accountName = user.name;
    }

    // Também monitoramos mudanças no usuário
    this.accountState.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user) this.accountName = user.name;
      });

    if (isPlatformBrowser(this.platformId)) {
      try {
        const stored = localStorage.getItem('theme');
        this.isLight = stored === 'light';
      } catch (e) {
        this.isLight = false;
      }
      this.applyTheme();
    }
  }

  mudarIdioma(idioma: string) {
    this.translate.use(idioma);
  }

  toggleTheme() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.isLight = !this.isLight;
    try {
      localStorage.setItem('theme', this.isLight ? 'light' : 'dark');
    } catch (e) {}
    this.applyTheme();
  }

  logout() {
    this.authService.logout();
  }

  private applyTheme() {
    if (!isPlatformBrowser(this.platformId)) return;

    const root = document.documentElement;
    if (this.isLight) root.classList.add('light');
    else root.classList.remove('light');
  }
}
