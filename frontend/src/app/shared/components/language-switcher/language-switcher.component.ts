import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatMenuModule, MatIconModule],
  template: `
    <div class="language-switcher">
      <button mat-button [matMenuTriggerFor]="menu" class="lang-btn">
        <mat-icon>language</mat-icon>
        {{ currentLang | uppercase }}
        <mat-icon>arrow_drop_down</mat-icon>
      </button>
      <mat-menu #menu="matMenu" class="lang-menu">
        <button mat-menu-item (click)="switchLanguage('pt-br')">
          <span>Português (Brasil)</span>
        </button>
        <button mat-menu-item (click)="switchLanguage('pt-pt')">
          <span>Português (Portugal)</span>
        </button>
      </mat-menu>
    </div>
  `,
  styles: [`
    .language-switcher {
      display: flex;
      align-items: center;
      padding: 8px;
    }
    .lang-btn {
      color: rgba(255, 255, 255, 0.8);
      font-weight: 500;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      transition: all 0.3s ease;
    }
    .lang-btn:hover {
      color: white;
      background: rgba(255, 255, 255, 0.1);
    }
  `]
})
export class LanguageSwitcherComponent {
  private translate = inject(TranslateService);

  get currentLang(): string {
    return this.translate.currentLang || 'pt-br';
  }

  switchLanguage(lang: string) {
    this.translate.use(lang);
  }
}
