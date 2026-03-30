import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private platformId = inject(PLATFORM_ID);
  isLoading = signal<boolean>(!isPlatformBrowser(this.platformId));
  loadingMessage = signal<string>('Carregando Paka bank...');

  show(message?: string) {
    if (message) this.loadingMessage.set(message);
    this.isLoading.set(true);
  }

  hide() {
    this.isLoading.set(false);
    this.loadingMessage.set('Carregando Capivara Bank...');
  }
}
