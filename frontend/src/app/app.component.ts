import { Component, OnInit, inject, PLATFORM_ID, NgZone } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AccountStateService } from './core/services/account-state.service';
import { TranslateService } from '@ngx-translate/core';
import { LoadingService } from './core/services/loading.service';
import { LoadingComponent } from './shared/components/loading/loading.component';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterModule, LoadingComponent, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);

  constructor(
    private accountState: AccountStateService,
    private translate: TranslateService,
    public loadingService: LoadingService
  ) {
    this.translate.addLangs(['pt-br', 'pt-pt']);
    this.translate.setFallbackLang(environment.defaultLang);
    const browserLang = this.translate.getBrowserCultureLang();
    this.translate.use(browserLang?.match(/pt-br|pt-pt/) ? browserLang : environment.defaultLang);
  }

  ngOnInit(): void {
    this.accountState.loadInitial();

    if (isPlatformBrowser(this.platformId)) {
      this.loadingService.show('Iniciando Capivara Bank...');
      
      // Simulate initial loading sequence for effect
      this.ngZone.runOutsideAngular(() => {
        setTimeout(() => {
          this.ngZone.run(() => {
            this.loadingService.hide();
          });
        }, 1500);
      });
    }
  }
}
