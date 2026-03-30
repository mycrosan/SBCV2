import { Component, Input, OnInit, inject, PLATFORM_ID, NgZone } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css'
})
export class LoadingComponent implements OnInit {
  @Input() message: string = 'Carregando...';
  
  images = ['/paca.jpg', '/paca2.png', '/paca3.png'];
  currentImageIndex = 0;

  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        setInterval(() => {
          this.ngZone.run(() => {
            this.currentImageIndex = (this.currentImageIndex + 1) % this.images.length;
          });
        }, 500);
      });
    }
  }
}
